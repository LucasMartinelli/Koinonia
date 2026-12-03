"""Atualiza os índices públicos da sede paulista. Requer Python 3.9+."""
import base64
import csv
import json
import re
import time
from datetime import date
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen
from urllib.robotparser import RobotFileParser

SITE = "https://ad.org.br"
AGENTE = "KoinoniaPesquisa/1.0"
DESTINO = Path(__file__).resolve().parent


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ancoras = []

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            self.ancoras.append(dict(attrs))


def ler(url, regras):
    if urlsplit(url).netloc != "ad.org.br" or not regras.can_fetch(AGENTE, url):
        raise ValueError(f"Fora do recorte da coleta: {url}")
    time.sleep(0.5)
    with urlopen(Request(url, headers={"User-Agent": AGENTE}), timeout=45) as resposta:
        return resposta.read(), resposta.headers


def publicacoes(regras):
    itens = []
    for tipo in ("pages", "posts"):
        pagina = 1
        while True:
            consulta = urlencode(dict(per_page=50, page=pagina, orderby="id", order="asc",
                                      _fields="link,title,date,modified"))
            corpo, cab = ler(f"{SITE}/wp-json/wp/v2/{tipo}?{consulta}", regras)
            for item in json.loads(corpo):
                itens.append((tipo, unescape(item["title"]["rendered"]), item["date"][:10],
                              item["modified"][:10], item["link"]))
            if pagina >= int(cab["X-WP-TotalPages"]):
                break
            pagina += 1
    return itens


def setores(regras):
    url = f"{SITE}/locations/"
    visitadas = set()
    itens = []
    while url:
        if url in visitadas:
            raise ValueError(f"Paginação circular em {url}")
        visitadas.add(url)
        corpo, _ = ler(url, regras)
        pagina = Links()
        pagina.feed(corpo.decode())
        proxima = None
        tamanho = len(itens)
        for link in pagina.ancoras:
            classes = link.get("class", "").split()
            if "read-more" in classes and "View Details " in link.get("title", ""):
                rotulo = link["title"].removeprefix("View Details ").strip()
                numero = re.match(r"SETOR\s*(\d+)", rotulo, re.I)
                itens.append((numero[1] if numero else "", rotulo, link["href"], url))
            if {"next", "page-numbers"}.issubset(classes):
                proxima = link["href"]
        if len(itens) == tamanho:
            raise ValueError(f"Listagem sem fichas em {url}")
        url = proxima
    return itens


def jornais(regras):
    corpo, _ = ler(f"{SITE}/jornal-ad-belem/", regras)
    itens = {}
    for valor in re.findall(r"FB3D_CLIENT_DATA\.push\('([^']+)'\)", corpo.decode()):
        leitor = json.loads(base64.b64decode(valor))
        for edicao in leitor["posts"].values():
            dados = edicao.get("data", {})
            url = dados.get("guid", "")
            if url.lower().endswith(".pdf"):
                itens[url] = (edicao["title"], dados.get("pdf_pages"), url)
    return list(itens.values())


def main():
    regras = RobotFileParser(f"{SITE}/robots.txt")
    regras.read()
    tabelas = [
        ("publicacoes", ("colecao", "titulo", "publicado", "modificado", "url"), publicacoes(regras)),
        ("setores", ("numero_publicado", "rotulo_publicado", "url", "pagina_de_origem"), setores(regras)),
        ("jornais", ("titulo_do_leitor", "paginas_indicadas", "url"), jornais(regras)),
    ]
    with TemporaryDirectory(dir=DESTINO) as temp:
        for nome, colunas, linhas in tabelas:
            if not linhas or len({linha[colunas.index("url")] for linha in linhas}) != len(linhas):
                raise ValueError(f"Índice vazio ou URLs repetidas em {nome}")
            arquivo = Path(temp, f"{nome}.csv")
            with arquivo.open("w", encoding="utf-8", newline="") as saida:
                tabela = csv.writer(saida, lineterminator="\n")
                tabela.writerow(("coleta", *colunas))
                tabela.writerows((date.today().isoformat(), *linha) for linha in linhas)
            print(f"{nome}: {len(linhas)}")
        for arquivo in Path(temp).iterdir():
            arquivo.replace(DESTINO / arquivo.name)


if __name__ == "__main__":
    main()
