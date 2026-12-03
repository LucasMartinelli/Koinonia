# Coleta pública e rastreabilidade

**Em validação · Fotografia de 03/12/2026, horário de São Paulo.** Estes índices permitem localizar a página ou edição original, conferir datas e repetir a busca. O recorte principal é a igreja em São Paulo sediada no Belenzinho. Sites de setor, campo, convenção, editoras e fornecedores aparecem com sua procedência no capítulo que usa cada informação.

| Frente | O que foi coletado | Como usar |
|---|---|---|
| Publicações da sede | **209 notícias e 22 páginas** da API pública do WordPress. Os índices de posts e páginas no sitemap traziam, respectivamente, 209 e 21 URLs. Usamos as coleções públicas da API para incluir também a página adicional. | [Catálogo de 231 URLs com título, publicação e modificação](publicacoes.csv). Data editorial, atualização do site e data do fato podem divergir. A coleção também contém páginas antigas do tema do site. |
| Diretório oficial | **10 páginas de listagem e 96 fichas vinculadas**, guardando número, rótulo, URL e página de origem. A extração seguiu o link de próxima página até o fim. | [Diretório extraído](setores.csv). Usar o rótulo exibido, pois algumas URLs antigas conservam nomes de demonstração em inglês. |
| Jornal impresso | **34 PDFs distintos** no leitor embutido, de novembro de 2023 a novembro de 2026, com intervalos. Foram recuperadas as 34 edições e extraído texto por página das 408 páginas. Em 28 páginas havia menos de 20 caracteres extraíveis. | [Índice dos jornais](jornais.csv). Localizar o PDF e conferir a página impressa. O leitor chega a reutilizar o destino de outubro de 2025. Não representam 34 meses consecutivos. |
| Evidência setorial e convencional | A secretaria do Setor 14 publicou dez downloads e dois formulários. Foram inspecionados nove modelos Office e as páginas dos formulários. Também foram examinados o estatuto, um boletim e um manual da convenção. | [O que havia em cada material e quais limites se aplicam](../secretaria-e-sistemas.md). O arquivo de atualização de software foi identificado pelo formato e pelo rótulo. |
| Outras fontes | Lojas de aplicativo, apresentações de fornecedores, páginas de congregações e campos, diretórios convencionais, textos de pesquisadores e norma contábil. | Cada achado remete ao endereço de origem, com unidade e período no texto. A planilha com as 231 URLs inventaria apenas o site da sede. |

## Repetir o levantamento dos índices

Com Python 3.9 ou superior e acesso à internet, execute na raiz do repositório:

```sh
python3 docs/01-ideacao-e-pesquisa/operacao-ad-belem/coleta/coletar.py
```

A rotina consulta as regras públicas de acesso, pagina as coleções `posts` e `pages`, segue as listagens de setores e lê os metadados que alimentam o visualizador do jornal. Ela atualiza os três CSVs ao concluir as leituras e conferir as URLs. Para comparar períodos, preserve a fotografia anterior antes de repetir. [Regras do site](https://ad.org.br/robots.txt) · [Mapa do site](https://ad.org.br/sitemap.xml) · [Diretório](https://ad.org.br/locations/) · [Jornal](https://ad.org.br/jornal-ad-belem/)

## Reproduzir a pesquisa de conteúdo

1. Para as notícias e páginas, use os mesmos dois endpoints do extrator com `_fields=link,date,title,content` e `orderby=id&order=asc`. Nesta rodada, foram lidos os 231 objetos, retirados marcação HTML, estilos e scripts do corpo publicado e pesquisados os termos em texto corrido. Foram abertas as fontes selecionadas e conferidos título, unidade, data do ato e conteúdo antes da síntese.
2. Para o jornal, ordene os PDFs do índice pela edição identificada na capa. Nesta rodada, extraiu-se o texto nativo de cada página com PDFKit. Foram procurados termos de governo, cadastro, finanças, cuidado, território e planos futuros. Quando as colunas se entrelaçavam no texto, a página diagramada ajudou a atribuir cada trecho à matéria correta, como em setembro de 2025, p. 5, e novembro de 2026, p. 4. Busca textual pode perder páginas com imagens, palavras hifenizadas e nomes variantes.
3. Para descoberta fora da sede, combine os identificadores da igreja ou do setor com termos como `rol`, `carta de mudança`, `Cred8`, `ERP`, `credencial`, `prestação de contas`, `engenharia`, `crivo`, `estatuto`, `diretoria`, `centenário` e `2027`. O material localizado em outro ministério serve para descobrir uma pergunta. Para afirmar uma regra do Belém, procurar seu ato, formulário ou relato no escopo correspondente.
4. Na revisão, compare cada afirmação sensível ao tempo com uma fonte datada e com a entidade emissora. Um expediente do jornal identifica titulares, um boletim vale para o ciclo divulgado e uma ficha da loja descreve o que o fornecedor anuncia. Divergências ficam registradas no capítulo pertinente. [Exemplo de divergência sobre a diretoria](../governo-e-papeis.md) · [Exemplo sobre a ordem do crivo](../secretaria-e-sistemas.md)

Os CSVs contêm índices bibliográficos e institucionais. O texto integral usado na triagem, os binários e as fichas individuais não integram este acervo. O resultado da coleta sobre a rede pública termina onde começa a necessidade de observar a operação interna. [Perguntas a levar à igreja](../../../05-implantacao/plano-de-discovery-operacional.md)
