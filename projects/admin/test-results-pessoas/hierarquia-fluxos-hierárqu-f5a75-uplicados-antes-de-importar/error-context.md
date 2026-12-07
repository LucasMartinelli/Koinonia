# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: hierarquia.spec.ts >> fluxos hierárquicos — administração, setor e igreja >> importação simulada valida formato e duplicados antes de importar
- Location: e2e/hierarquia.spec.ts:56:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText(/1 pessoa\(s\) importada\(s\)/).first()
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText(/1 pessoa\(s\) importada\(s\)/).first() with timeout 5000ms
  - waiting for getByText(/1 pessoa\(s\) importada\(s\)/).first()

```

```yaml
- link "Pular para o conteúdo":
  - /url: "#conteudo-principal"
- complementary "Navegação principal":
  - link "Assembleia de Deus em São Paulo — Ministério do Belém":
    - /url: /gestao/inicio
    - img "Assembleia de Deus em São Paulo — Ministério do Belém"
  - navigation:
    - heading "Principal" [level=2]
    - link "Início":
      - /url: /gestao/inicio
    - heading "Secretaria" [level=2]
    - link "Pessoas":
      - /url: /gestao/pessoas
    - link "Solicitações":
      - /url: /gestao/solicitacoes
    - link "Documentos":
      - /url: /gestao/documentos
    - link "Batismo":
      - /url: /gestao/batismo
    - heading "Operação" [level=2]
    - link "Agenda":
      - /url: /gestao/agenda
    - link "Grupos":
      - /url: /gestao/grupos
    - link "Escalas":
      - /url: /gestao/escalas
    - link "EBD":
      - /url: /gestao/ebd
    - link "Avisos":
      - /url: /gestao/avisos
    - heading "Tesouraria" [level=2]
    - link "Painel financeiro":
      - /url: /gestao/tesouraria/painel
    - link "Lançamentos":
      - /url: /gestao/tesouraria/lancamentos
    - link "Prestação de contas":
      - /url: /gestao/tesouraria/prestacao-contas
    - heading "Administração" [level=2]
    - link "Unidades":
      - /url: /gestao/estrutura/unidades
    - link "Acessos":
      - /url: /gestao/estrutura/acessos
    - link "Relatórios":
      - /url: /gestao/relatorios
  - text: Perfil
  - strong: Administração geral · Sede do Ministério
- banner:
  - button "Sede do Ministério Setor 01"
  - button "Buscar página, pessoa ou ação": Buscar página, pessoa ou ação… ⌘K
  - button "Abrir menu da conta de Lucas Martinelli":
    - strong: Lucas Martinelli
    - text: Administração geral
- main:
  - heading "Pessoas" [level=1]
  - button "Ações administrativas"
  - button " Nova pessoa"
  - navigation "Visões do módulo Pessoas":
    - button "Pessoas 36" [pressed]
    - button "Aniversariantes 5"
  - searchbox "Buscar pessoa"
  - button "Vínculo "
  - button "Cargo ou função "
  - button "Situação "
  - button "Pendências "
  - button "Igreja "
  - button "Nome A–Z"
  - text: 36 pessoas
  - group "Segmentos rápidos":
    - button "Todas 36"
    - button "Membros 31"
    - button "Congregados 4"
    - button "Candidatos a batismo 1"
    - button "Em revisão 1"
  - table:
    - rowgroup:
      - row "Pessoa Vínculo Cargo ou função Situação Pendências Igreja Ações":
        - columnheader "Pessoa"
        - columnheader "Vínculo"
        - columnheader "Cargo ou função"
        - columnheader "Situação"
        - columnheader "Pendências"
        - columnheader "Igreja"
        - columnheader "Ações"
    - rowgroup:
      - row "AS Ana Beatriz Souza P-0003 Membro Secretária Ativo 1 pendência Sede do Ministério Abrir ações de Ana Beatriz Souza":
        - cell "AS Ana Beatriz Souza P-0003":
          - text: AS
          - button "Ana Beatriz Souza"
          - text: P-0003
        - cell "Membro"
        - cell "Secretária"
        - cell "Ativo"
        - cell "1 pendência"
        - cell "Sede do Ministério"
        - cell "Abrir ações de Ana Beatriz Souza":
          - button "Abrir ações de Ana Beatriz Souza": 
      - row "AB Anderson Luiz Barbosa P-0031 Membro Auxiliar Ativo — Igreja Monte Horebe Abrir ações de Anderson Luiz Barbosa":
        - cell "AB Anderson Luiz Barbosa P-0031":
          - text: AB
          - button "Anderson Luiz Barbosa"
          - text: P-0031
        - cell "Membro"
        - cell "Auxiliar"
        - cell "Ativo"
        - cell "—"
        - cell "Igreja Monte Horebe"
        - cell "Abrir ações de Anderson Luiz Barbosa":
          - button "Abrir ações de Anderson Luiz Barbosa": 
      - row "AM Andréia Cristina Melo P-0023 Membro — Ativo — Igreja de Vila Constância Abrir ações de Andréia Cristina Melo":
        - cell "AM Andréia Cristina Melo P-0023":
          - text: AM
          - button "Andréia Cristina Melo"
          - text: P-0023
        - cell "Membro"
        - cell "—"
        - cell "Ativo"
        - cell "—"
        - cell "Igreja de Vila Constância"
        - cell "Abrir ações de Andréia Cristina Melo":
          - button "Abrir ações de Andréia Cristina Melo": 
      - row "BP Beatriz Cardoso Pires P-0009 Membro — Ativo 1 pendência Sede do Ministério Abrir ações de Beatriz Cardoso Pires":
        - cell "BP Beatriz Cardoso Pires P-0009":
          - text: BP
          - button "Beatriz Cardoso Pires"
          - text: P-0009
        - cell "Membro"
        - cell "—"
        - cell "Ativo"
        - cell "1 pendência"
        - cell "Sede do Ministério"
        - cell "Abrir ações de Beatriz Cardoso Pires":
          - button "Abrir ações de Beatriz Cardoso Pires": 
      - row "CS Camila Duarte Serrano P-0028 Congregado — Ativo — Igreja de Vila Constância Abrir ações de Camila Duarte Serrano":
        - cell "CS Camila Duarte Serrano P-0028":
          - text: CS
          - button "Camila Duarte Serrano"
          - text: P-0028
        - cell "Congregado"
        - cell "—"
        - cell "Ativo"
        - cell "—"
        - cell "Igreja de Vila Constância"
        - cell "Abrir ações de Camila Duarte Serrano":
          - button "Abrir ações de Camila Duarte Serrano": 
      - row "CR Carlos Eduardo Rocha P-0006 Membro — Ativo 1 pendência Igreja Nova Aliança Abrir ações de Carlos Eduardo Rocha":
        - cell "CR Carlos Eduardo Rocha P-0006":
          - text: CR
          - button "Carlos Eduardo Rocha"
          - text: P-0006
        - cell "Membro"
        - cell "—"
        - cell "Ativo"
        - cell "1 pendência"
        - cell "Igreja Nova Aliança"
        - cell "Abrir ações de Carlos Eduardo Rocha":
          - button "Abrir ações de Carlos Eduardo Rocha": 
      - row "CR Cícero Botelho Reis P-0012 Membro Administrador Ativo 1 pendência Sede do Ministério Abrir ações de Cícero Botelho Reis":
        - cell "CR Cícero Botelho Reis P-0012":
          - text: CR
          - button "Cícero Botelho Reis"
          - text: P-0012
        - cell "Membro"
        - cell "Administrador"
        - cell "Ativo"
        - cell "1 pendência"
        - cell "Sede do Ministério"
        - cell "Abrir ações de Cícero Botelho Reis":
          - button "Abrir ações de Cícero Botelho Reis": 
      - row "CB Cristina Alves Barboza P-0034 Membro — Ativo — Igreja Betel Abrir ações de Cristina Alves Barboza":
        - cell "CB Cristina Alves Barboza P-0034":
          - text: CB
          - button "Cristina Alves Barboza"
          - text: P-0034
        - cell "Membro"
        - cell "—"
        - cell "Ativo"
        - cell "—"
        - cell "Igreja Betel"
        - cell "Abrir ações de Cristina Alves Barboza":
          - button "Abrir ações de Cristina Alves Barboza": 
      - row "DM Daniel Moraes P-0015 Membro Presbítero Ativo 1 pendência Igreja de Vila Constância Abrir ações de Daniel Moraes":
        - cell "DM Daniel Moraes P-0015":
          - text: DM
          - button "Daniel Moraes"
          - text: P-0015
        - cell "Membro"
        - cell "Presbítero"
        - cell "Ativo"
        - cell "1 pendência"
        - cell "Igreja de Vila Constância"
        - cell "Abrir ações de Daniel Moraes":
          - button "Abrir ações de Daniel Moraes": 
      - row "DF Débora Lins Freire P-0013 Membro Secretária Ativo 1 pendência Sede Setorial Cidade Ademar Abrir ações de Débora Lins Freire":
        - cell "DF Débora Lins Freire P-0013":
          - text: DF
          - button "Débora Lins Freire"
          - text: P-0013
        - cell "Membro"
        - cell "Secretária"
        - cell "Ativo"
        - cell "1 pendência"
        - cell "Sede Setorial Cidade Ademar"
        - cell "Abrir ações de Débora Lins Freire":
          - button "Abrir ações de Débora Lins Freire": 
      - row "EC Eunice Barbosa Cavalcante P-0021 Membro — Ativo — Igreja de Vila Constância Abrir ações de Eunice Barbosa Cavalcante":
        - cell "EC Eunice Barbosa Cavalcante P-0021":
          - text: EC
          - button "Eunice Barbosa Cavalcante"
          - text: P-0021
        - cell "Membro"
        - cell "—"
        - cell "Ativo"
        - cell "—"
        - cell "Igreja de Vila Constância"
        - cell "Abrir ações de Eunice Barbosa Cavalcante":
          - button "Abrir ações de Eunice Barbosa Cavalcante": 
      - row "FV Felipe Arruda Vasques P-0032 Membro — Ativo — Sede Setorial Cidade Ademar Abrir ações de Felipe Arruda Vasques":
        - cell "FV Felipe Arruda Vasques P-0032":
          - text: FV
          - button "Felipe Arruda Vasques"
          - text: P-0032
        - cell "Membro"
        - cell "—"
        - cell "Ativo"
        - cell "—"
        - cell "Sede Setorial Cidade Ademar"
        - cell "Abrir ações de Felipe Arruda Vasques":
          - button "Abrir ações de Felipe Arruda Vasques": 
      - row "GP Gabriel Santana Pires P-0019 Membro — Ativo — Igreja de Vila Constância Abrir ações de Gabriel Santana Pires":
        - cell "GP Gabriel Santana Pires P-0019":
          - text: GP
          - button "Gabriel Santana Pires"
          - text: P-0019
        - cell "Membro"
        - cell "—"
        - cell "Ativo"
        - cell "—"
        - cell "Igreja de Vila Constância"
        - cell "Abrir ações de Gabriel Santana Pires":
          - button "Abrir ações de Gabriel Santana Pires": 
      - row "IR Igor Nascimento Rios P-0029 Membro — Ativo — Igreja de Vila Constância Abrir ações de Igor Nascimento Rios":
        - cell "IR Igor Nascimento Rios P-0029":
          - text: IR
          - button "Igor Nascimento Rios"
          - text: P-0029
        - cell "Membro"
        - cell "—"
        - cell "Ativo"
        - cell "—"
        - cell "Igreja de Vila Constância"
        - cell "Abrir ações de Igor Nascimento Rios":
          - button "Abrir ações de Igor Nascimento Rios": 
      - row "IU Importada Teste Um P-0036 Membro — Ativo 1 pendência Sede do Ministério Abrir ações de Importada Teste Um":
        - cell "IU Importada Teste Um P-0036":
          - text: IU
          - button "Importada Teste Um"
          - text: P-0036
        - cell "Membro"
        - cell "—"
        - cell "Ativo"
        - cell "1 pendência"
        - cell "Sede do Ministério"
        - cell "Abrir ações de Importada Teste Um":
          - button "Abrir ações de Importada Teste Um": 
      - row "JC Jéssica Ribeiro Coutinho P-0024 Membro — Ativo — Igreja de Vila Constância Abrir ações de Jéssica Ribeiro Coutinho":
        - cell "JC Jéssica Ribeiro Coutinho P-0024":
          - text: JC
          - button "Jéssica Ribeiro Coutinho"
          - text: P-0024
        - cell "Membro"
        - cell "—"
        - cell "Ativo"
        - cell "—"
        - cell "Igreja de Vila Constância"
        - cell "Abrir ações de Jéssica Ribeiro Coutinho":
          - button "Abrir ações de Jéssica Ribeiro Coutinho": 
      - row "JS João Pedro Santos P-0002 Membro Tesoureiro Em revisão 1 pendência Igreja de Vila Constância Abrir ações de João Pedro Santos":
        - cell "JS João Pedro Santos P-0002":
          - text: JS
          - button "João Pedro Santos"
          - text: P-0002
        - cell "Membro"
        - cell "Tesoureiro"
        - cell "Em revisão"
        - cell "1 pendência"
        - cell "Igreja de Vila Constância"
        - cell "Abrir ações de João Pedro Santos":
          - button "Abrir ações de João Pedro Santos": 
      - row "LR Larissa Monteiro Rezende P-0020 Congregado — Ativo — Igreja de Vila Constância Abrir ações de Larissa Monteiro Rezende":
        - cell "LR Larissa Monteiro Rezende P-0020":
          - text: LR
          - button "Larissa Monteiro Rezende"
          - text: P-0020
        - cell "Congregado"
        - cell "—"
        - cell "Ativo"
        - cell "—"
        - cell "Igreja de Vila Constância"
        - cell "Abrir ações de Larissa Monteiro Rezende":
          - button "Abrir ações de Larissa Monteiro Rezende": 
      - row "LC Luiza Fernandes Costa P-0005 Membro — Afastado 1 pendência Igreja Monte Horebe Abrir ações de Luiza Fernandes Costa":
        - cell "LC Luiza Fernandes Costa P-0005":
          - text: LC
          - button "Luiza Fernandes Costa"
          - text: P-0005
        - cell "Membro"
        - cell "—"
        - cell "Afastado"
        - cell "1 pendência"
        - cell "Igreja Monte Horebe"
        - cell "Abrir ações de Luiza Fernandes Costa":
          - button "Abrir ações de Luiza Fernandes Costa": 
      - row "MT Marcos Vinícius Teles P-0010 Candidato a batismo — Ativo — Igreja de Vila Constância Abrir ações de Marcos Vinícius Teles":
        - cell "MT Marcos Vinícius Teles P-0010":
          - text: MT
          - button "Marcos Vinícius Teles"
          - text: P-0010
        - cell "Candidato a batismo"
        - cell "—"
        - cell "Ativo"
        - cell "—"
        - cell "Igreja de Vila Constância"
        - cell "Abrir ações de Marcos Vinícius Teles":
          - button "Abrir ações de Marcos Vinícius Teles": 
      - row "MR Maria Fernanda Ribeiro P-0001 Membro — Ativo — Igreja de Vila Constância Abrir ações de Maria Fernanda Ribeiro":
        - cell "MR Maria Fernanda Ribeiro P-0001":
          - text: MR
          - button "Maria Fernanda Ribeiro"
          - text: P-0001
        - cell "Membro"
        - cell "—"
        - cell "Ativo"
        - cell "—"
        - cell "Igreja de Vila Constância"
        - cell "Abrir ações de Maria Fernanda Ribeiro":
          - button "Abrir ações de Maria Fernanda Ribeiro": 
      - row "MR Maria Fernanda Ribeiro P-0011 Membro — Ativo — Igreja Monte Horebe Abrir ações de Maria Fernanda Ribeiro":
        - cell "MR Maria Fernanda Ribeiro P-0011":
          - text: MR
          - button "Maria Fernanda Ribeiro"
          - text: P-0011
        - cell "Membro"
        - cell "—"
        - cell "Ativo"
        - cell "—"
        - cell "Igreja Monte Horebe"
        - cell "Abrir ações de Maria Fernanda Ribeiro":
          - button "Abrir ações de Maria Fernanda Ribeiro": 
      - row "MC Marta Silveira Campos P-0030 Membro — Ativo — Igreja Monte Horebe Abrir ações de Marta Silveira Campos":
        - cell "MC Marta Silveira Campos P-0030":
          - text: MC
          - button "Marta Silveira Campos"
          - text: P-0030
        - cell "Membro"
        - cell "—"
        - cell "Ativo"
        - cell "—"
        - cell "Igreja Monte Horebe"
        - cell "Abrir ações de Marta Silveira Campos":
          - button "Abrir ações de Marta Silveira Campos": 
      - row "NC Natália Regina Cury P-0033 Membro — Ativo — Sede Setorial Cidade Ademar Abrir ações de Natália Regina Cury":
        - cell "NC Natália Regina Cury P-0033":
          - text: NC
          - button "Natália Regina Cury"
          - text: P-0033
        - cell "Membro"
        - cell "—"
        - cell "Ativo"
        - cell "—"
        - cell "Sede Setorial Cidade Ademar"
        - cell "Abrir ações de Natália Regina Cury":
          - button "Abrir ações de Natália Regina Cury": 
      - row "PF Patrícia Gomes Farias P-0025 Membro — Ativo — Igreja de Vila Constância Abrir ações de Patrícia Gomes Farias":
        - cell "PF Patrícia Gomes Farias P-0025":
          - text: PF
          - button "Patrícia Gomes Farias"
          - text: P-0025
        - cell "Membro"
        - cell "—"
        - cell "Ativo"
        - cell "—"
        - cell "Igreja de Vila Constância"
        - cell "Abrir ações de Patrícia Gomes Farias":
          - button "Abrir ações de Patrícia Gomes Farias": 
      - row "PL Pedro Henrique Lima P-0004 Membro Professor Ativo 1 pendência Igreja Monte Horebe Abrir ações de Pedro Henrique Lima":
        - cell "PL Pedro Henrique Lima P-0004":
          - text: PL
          - button "Pedro Henrique Lima"
          - text: P-0004
        - cell "Membro"
        - cell "Professor"
        - cell "Ativo"
        - cell "1 pendência"
        - cell "Igreja Monte Horebe"
        - cell "Abrir ações de Pedro Henrique Lima":
          - button "Abrir ações de Pedro Henrique Lima": 
      - row "PV Priscila Nunes Valério P-0018 Membro — Ativo — Igreja de Vila Constância Abrir ações de Priscila Nunes Valério":
        - cell "PV Priscila Nunes Valério P-0018":
          - text: PV
          - button "Priscila Nunes Valério"
          - text: P-0018
        - cell "Membro"
        - cell "—"
        - cell "Ativo"
        - cell "—"
        - cell "Igreja de Vila Constância"
        - cell "Abrir ações de Priscila Nunes Valério":
          - button "Abrir ações de Priscila Nunes Valério": 
      - row "RA Rafael Costa Almeida P-0017 Membro Auxiliar Ativo — Igreja de Vila Constância Abrir ações de Rafael Costa Almeida":
        - cell "RA Rafael Costa Almeida P-0017":
          - text: RA
          - button "Rafael Costa Almeida"
          - text: P-0017
        - cell "Membro"
        - cell "Auxiliar"
        - cell "Ativo"
        - cell "—"
        - cell "Igreja de Vila Constância"
        - cell "Abrir ações de Rafael Costa Almeida":
          - button "Abrir ações de Rafael Costa Almeida": 
      - row "RP Raquel Domingues Pinto P-0022 Membro — Ativo — Igreja de Vila Constância Abrir ações de Raquel Domingues Pinto":
        - cell "RP Raquel Domingues Pinto P-0022":
          - text: RP
          - button "Raquel Domingues Pinto"
          - text: P-0022
        - cell "Membro"
        - cell "—"
        - cell "Ativo"
        - cell "—"
        - cell "Igreja de Vila Constância"
        - cell "Abrir ações de Raquel Domingues Pinto":
          - button "Abrir ações de Raquel Domingues Pinto": 
      - row "RL Renata Souza Leitão P-0026 Congregado — Ativo — Igreja de Vila Constância Abrir ações de Renata Souza Leitão":
        - cell "RL Renata Souza Leitão P-0026":
          - text: RL
          - button "Renata Souza Leitão"
          - text: P-0026
        - cell "Congregado"
        - cell "—"
        - cell "Ativo"
        - cell "—"
        - cell "Igreja de Vila Constância"
        - cell "Abrir ações de Renata Souza Leitão":
          - button "Abrir ações de Renata Souza Leitão": 
      - row "RN Rute Almeida Nogueira P-0007 Congregado — Ativo 1 pendência Igreja Betel Abrir ações de Rute Almeida Nogueira":
        - cell "RN Rute Almeida Nogueira P-0007":
          - text: RN
          - button "Rute Almeida Nogueira"
          - text: P-0007
        - cell "Congregado"
        - cell "—"
        - cell "Ativo"
        - cell "1 pendência"
        - cell "Igreja Betel"
        - cell "Abrir ações de Rute Almeida Nogueira":
          - button "Abrir ações de Rute Almeida Nogueira": 
      - row "SR Samuel Costa Reis P-0035 Membro — Ativo — Igreja de Vila Constância Abrir ações de Samuel Costa Reis":
        - cell "SR Samuel Costa Reis P-0035":
          - text: SR
          - button "Samuel Costa Reis"
          - text: P-0035
        - cell "Membro"
        - cell "—"
        - cell "Ativo"
        - cell "—"
        - cell "Igreja de Vila Constância"
        - cell "Abrir ações de Samuel Costa Reis":
          - button "Abrir ações de Samuel Costa Reis": 
      - row "SD Solange Aparecida Diniz P-0016 Membro Secretária Ativo 1 pendência Igreja Betel Abrir ações de Solange Aparecida Diniz":
        - cell "SD Solange Aparecida Diniz P-0016":
          - text: SD
          - button "Solange Aparecida Diniz"
          - text: P-0016
        - cell "Membro"
        - cell "Secretária"
        - cell "Ativo"
        - cell "1 pendência"
        - cell "Igreja Betel"
        - cell "Abrir ações de Solange Aparecida Diniz":
          - button "Abrir ações de Solange Aparecida Diniz": 
      - row "SB Sônia Regina Batista P-0014 Membro Secretária Ativo — Igreja de Vila Constância Abrir ações de Sônia Regina Batista":
        - cell "SB Sônia Regina Batista P-0014":
          - text: SB
          - button "Sônia Regina Batista"
          - text: P-0014
        - cell "Membro"
        - cell "Secretária"
        - cell "Ativo"
        - cell "—"
        - cell "Igreja de Vila Constância"
        - cell "Abrir ações de Sônia Regina Batista":
          - button "Abrir ações de Sônia Regina Batista": 
      - row "TF Tiago Henrique Ferreira P-0008 Membro Líder de grupo Ativo 1 pendência Igreja Betel Abrir ações de Tiago Henrique Ferreira":
        - cell "TF Tiago Henrique Ferreira P-0008":
          - text: TF
          - button "Tiago Henrique Ferreira"
          - text: P-0008
        - cell "Membro"
        - cell "Líder de grupo"
        - cell "Ativo"
        - cell "1 pendência"
        - cell "Igreja Betel"
        - cell "Abrir ações de Tiago Henrique Ferreira":
          - button "Abrir ações de Tiago Henrique Ferreira": 
      - row "VP Vitor Hugo Almeida Prado P-0027 Membro — Ativo — Igreja de Vila Constância Abrir ações de Vitor Hugo Almeida Prado":
        - cell "VP Vitor Hugo Almeida Prado P-0027":
          - text: VP
          - button "Vitor Hugo Almeida Prado"
          - text: P-0027
        - cell "Membro"
        - cell "—"
        - cell "Ativo"
        - cell "—"
        - cell "Igreja de Vila Constância"
        - cell "Abrir ações de Vitor Hugo Almeida Prado":
          - button "Abrir ações de Vitor Hugo Almeida Prado": 
- button "Abrir contexto de demonstração": Contexto
```

# Test source

```ts
  1   | import { expect, test } from '@playwright/test';
  2   | import { loginAs } from './helpers';
  3   | 
  4   | test.describe('fluxos hierárquicos — administração, setor e igreja', () => {
  5   |   test('transferência move somente a pessoa por ID após aceite do destino', async ({ page }) => {
  6   |     await loginAs(page, 'secretaria-setorial');
  7   |     await page.goto('/gestao/pessoas');
  8   |     await page.locator('tbody tr', { hasText: 'P-0001' }).first().click();
  9   |     await page.getByRole('button', { name: 'Iniciar solicitação/documento' }).click();
  10  | 
  11  |     await page.locator('#request-type').selectOption('Carta de transferência');
  12  |     await page.locator('#request-destino').selectOption('cong-betel');
  13  |     await page.locator('#request-detail').fill('Mudança de residência para outro bairro.');
  14  |     await page.getByRole('button', { name: 'Abrir solicitação' }).click();
  15  |     await expect(page.getByText(/Solicitação S-.* aberta/).first()).toBeVisible();
  16  | 
  17  |     await page.getByRole('link', { name: 'Solicitações', exact: true }).click();
  18  |     const row = page.locator('tbody tr', { hasText: 'Maria Fernanda Ribeiro' }).first();
  19  |     await row.getByRole('button', { name: 'Aprovar origem' }).click();
  20  |     await expect(page.getByText(/aguarda aceite da unidade de destino/).first()).toBeVisible();
  21  | 
  22  |     await page.getByRole('link', { name: 'Pessoas', exact: true }).click();
  23  |     const mariaAntes = page.locator('tbody tr', { hasText: 'P-0001' });
  24  |     await expect(mariaAntes.first().getByText('Igreja de Vila Constância').first()).toBeVisible();
  25  | 
  26  |     await page.getByRole('link', { name: 'Solicitações', exact: true }).click();
  27  |     await row.getByRole('button', { name: 'Aceitar destino' }).click();
  28  |     await expect(page.getByText(/vínculo movido somente após aceite do destino/).first()).toBeVisible();
  29  | 
  30  |     await page.getByRole('link', { name: 'Pessoas', exact: true }).click();
  31  |     const mariaDepois = page.locator('tbody tr', { hasText: 'P-0001' });
  32  |     await expect(mariaDepois.first().getByText('Igreja Betel').first()).toBeVisible();
  33  |     await expect(page.locator('tbody tr', { hasText: 'P-0011' }).getByText('Monte Horebe')).toBeVisible();
  34  |   });
  35  | 
  36  | 
  37  |   test('transferência entre setores bloqueia aceite fora da custódia do destino', async ({ page }) => {
  38  |     await loginAs(page, 'secretaria-setorial');
  39  |     await page.goto('/gestao/pessoas');
  40  |     await page.locator('tbody tr', { hasText: 'P-0004' }).first().click();
  41  |     await page.getByRole('button', { name: 'Iniciar solicitação/documento' }).click();
  42  | 
  43  |     await page.locator('#request-type').selectOption('Carta de mudança');
  44  |     await page.locator('#request-destino').selectOption('cong-nova');
  45  |     await page.locator('#request-detail').fill('Mudança para outro setor administrativo.');
  46  |     await page.getByRole('button', { name: 'Abrir solicitação' }).click();
  47  | 
  48  |     await page.getByRole('link', { name: 'Solicitações', exact: true }).click();
  49  |     const row = page.locator('tbody tr', { hasText: 'Pedro Henrique Lima' }).first();
  50  |     await row.getByRole('button', { name: 'Aprovar origem' }).click();
  51  |     await expect(page.getByText(/aguarda aceite da unidade de destino/).first()).toBeVisible();
  52  |     await expect(row.getByRole('button', { name: 'Aceitar destino' })).toHaveCount(0);
  53  |     await row.getByRole('button', { name: /Abrir detalhes/ }).click();
  54  |     await expect(page.getByText(/A próxima ação cabe à Igreja Nova Aliança/)).toBeVisible();
  55  |   });
  56  | 
  57  |   test('importação simulada valida formato e duplicados antes de importar', async ({ page }) => {
  58  |     await page.goto('/gestao/pessoas');
  59  |     await expect(page.locator('tbody tr')).toHaveCount(35);
  60  | 
  61  |     await page.getByRole('button', { name: 'Ações administrativas' }).click();
  62  |     await page.getByRole('menuitem', { name: 'Importar lista' }).click();
  63  |     await page.locator('#import-paste').fill('Importada Teste Um; (11) 90000-2001\nMaria Fernanda Ribeiro; (11) 90000-0001\nLinha Quebrada');
  64  |     await expect(page.getByText('1 válidas')).toBeVisible();
  65  |     await expect(page.getByText('1 duplicadas')).toBeVisible();
  66  |     await expect(page.getByText('1 inválidas')).toBeVisible();
  67  | 
> 68  |     await page.getByRole('button', { name: 'Confirmar importação' }).click();
      |                                                                          ^ Error: expect(locator).toBeVisible() failed
  69  |     await expect(page.getByText(/1 pessoa\(s\) importada\(s\)/).first()).toBeVisible();
  70  |     await expect(page.locator('tbody tr')).toHaveCount(36);
  71  |     await expect(page.getByText('Importada Teste Um')).toBeVisible();
  72  |   });
  73  | 
  74  |   test('calendário mensal mostra eventos, detalhe com escalas e criação navega ao mês', async ({ page }) => {
  75  |     // gestão de grade/eventos é função da igreja local — níveis superiores só acompanham
  76  |     await loginAs(page, 'secretaria-local');
  77  |     await page.goto('/gestao/agenda');
  78  |     await expect(page.getByRole('heading', { name: /Dezembro de 2026/ })).toBeVisible();
  79  |     await expect(page.getByRole('button', { name: /Culto de celebração/ }).first()).toBeVisible();
  80  | 
  81  |     await page.getByRole('button', { name: /Escola bíblica dominical/ }).first().click();
  82  |     await expect(page.getByRole('heading', { name: 'Escalas vinculadas' })).toBeVisible();
  83  |     await expect(page.getByText(/Professor — Daniel Moraes/)).toBeVisible();
  84  |     await page.locator('.p-dialog-close-button').click();
  85  | 
  86  |     await page.getByRole('button', { name: 'Novo evento' }).click();
  87  |     await page.locator('#ev-title').fill('Vigília da família E2E');
  88  |     await page.locator('#ev-date').fill('2027-01-15');
  89  |     await page.getByRole('button', { name: 'Cadastrar evento' }).click();
  90  | 
  91  |     await expect(page.getByRole('heading', { name: /Janeiro de 2027/ })).toBeVisible();
  92  |     await expect(page.getByRole('button', { name: /Vigília da família E2E/ })).toBeVisible();
  93  |   });
  94  | 
  95  |   test('repasse Sede Setorial→igreja cria par e prestação separa operação própria da revisão superior', async ({ page }) => {
  96  |     await loginAs(page, 'tesouraria-setorial');
  97  |     await page.goto('/gestao/tesouraria/lancamentos');
  98  |     await page.getByRole('button', { name: 'Novo repasse' }).click();
  99  |     await page.locator('#repasse-origem').selectOption('sede-cidade-ademar');
  100 |     await page.locator('#repasse-destino').selectOption('cong-betel');
  101 |     await page.locator('#repasse-valor').fill('750');
  102 |     await page.getByRole('button', { name: 'Criar repasse' }).click();
  103 |     await expect(page.getByText(/Repasse interno criado/).first()).toBeVisible();
  104 |     await expect(page.locator('tbody tr', { hasText: 'Repasse interno enviado para Igreja Betel' })).toHaveCount(1);
  105 |     await expect(page.locator('tbody tr', { hasText: 'Repasse interno recebido de Sede Setorial Cidade Ademar' })).toHaveCount(1);
  106 | 
  107 |     await page.getByLabel('Seções da tesouraria').getByRole('link', { name: 'Prestação de contas' }).click();
  108 |     const horebe = page.locator('tbody tr', { hasText: 'Monte Horebe' });
  109 |     await expect(horebe.getByText('rede subordinada')).toBeVisible();
  110 |     await expect(horebe.getByRole('button', { name: 'Fechar e enviar' })).toBeDisabled();
  111 | 
  112 |     const propria = page.locator('tbody tr', { hasText: 'Sede Setorial Cidade Ademar' }).filter({ hasText: 'operação própria' });
  113 |     await expect(propria.getByText('enviada')).toBeVisible();
  114 |     // A prestação da própria sede não se autohomologa: o recebimento cabe à Sede do Ministério.
  115 |     await expect(propria.getByRole('button', { name: 'Receber' })).toBeDisabled();
  116 |     await expect(propria.getByRole('button', { name: 'Homologar' })).toBeDisabled();
  117 |   });
  118 | });
  119 | 
```