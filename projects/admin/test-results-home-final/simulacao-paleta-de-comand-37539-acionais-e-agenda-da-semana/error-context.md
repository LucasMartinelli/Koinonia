# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: simulacao.spec.ts >> paleta de comando e simulação de estados >> home mostra pendências operacionais e agenda da semana
- Location: e2e/simulacao.spec.ts:66:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('.pendency-list').getByText(/Solicitações aguardando atendimento/)
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('.pendency-list').getByText(/Solicitações aguardando atendimento/) with timeout 5000ms
  - waiting for locator('.pendency-list').getByText(/Solicitações aguardando atendimento/)

```

```yaml
- link "Pular para o conteúdo":
  - /url: "#conteudo-principal"
- complementary "Navegação principal":
  - link "Ministério do Belém":
    - /url: /gestao/inicio
    - strong: Ministério do Belém
  - navigation:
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
- banner:
  - button "Sede do Ministério Setor 01"
  - button "Buscar página, pessoa ou ação": Buscar página, pessoa ou ação… ⌘K
  - button "Abrir menu da conta de Lucas Martinelli":
    - strong: Lucas Martinelli
    - text: Administração geral
- main:
  - heading "Boa tarde" [level=1]
  - paragraph: quinta-feira, 3 de dezembro
  - region "Área operacional":
    - navigation "Ações rápidas":
      - link "Cadastrar pessoa":
        - /url: /gestao/pessoas?acao=nova
        - text: Nova pessoa
      - link "Consultar solicitações":
        - /url: /gestao/solicitacoes?status=pendente
        - text: Solicitações
      - link "Publicar aviso":
        - /url: /gestao/avisos?acao=novo
        - text: Novo aviso
    - region "Governo da rede":
      - heading "Governo da rede" [level=2]
      - paragraph: Operação própria e igrejas vinculadas da Sede do Ministério
      - text: 5 unidades com pendências
      - link "0 trâmites sob decisão deste nível 6 em supervisão":
        - /url: /gestao/solicitacoes
        - strong: "0"
        - text: trâmites sob decisão deste nível 6 em supervisão
      - link "0 prestações para receber 0 em conferência":
        - /url: /gestao/tesouraria/prestacao-contas
        - strong: "0"
        - text: prestações para receber 0 em conferência
      - link "2 relatórios aguardando conferência 1 devolvidos às unidades":
        - /url: /gestao/relatorios
        - strong: "2"
        - text: relatórios aguardando conferência 1 devolvidos às unidades
      - link "2 igrejas com envio incompleto cobertura média 33%":
        - /url: /gestao/relatorios
        - strong: "2"
        - text: igrejas com envio incompleto cobertura média 33%
      - text: Igreja Betel 2 solicitações · prestação em conferência · 1 relatório Igreja de Vila Constância 3 solicitações · prestação aberta · 1 relatório Sede Setorial Cidade Ademar prestação enviada · 2 relatórios Igreja Monte Horebe prestação aberta · 1 relatório Igreja Nova Aliança prestação aberta · 1 relatório
    - region "Pendências":
      - heading "Pendências" [level=2]
      - text: 38 itens
      - region "Para agir":
        - heading "Para agir" [level=3]
        - link "1 Solicitação devolvida para correção ajustar informações e reencaminhar Corrigir":
          - /url: /gestao/solicitacoes?status=devolvida
          - text: "1"
          - strong: Solicitação devolvida para correção
          - text: ajustar informações e reencaminhar Corrigir
        - link "12 Cadastros com informações incompletas nascimento ou contato aguardando revisão Revisar":
          - /url: /gestao/pessoas?completude=pendente
          - text: "12"
          - strong: Cadastros com informações incompletas
          - text: nascimento ou contato aguardando revisão Revisar
        - link "5 Lançamentos por conciliar bloqueia o fechamento da tesouraria Conciliar":
          - /url: /gestao/tesouraria/lancamentos
          - text: "5"
          - strong: Lançamentos por conciliar
          - text: bloqueia o fechamento da tesouraria Conciliar
        - link "4 Prestações de contas abertas fechamento do período em andamento Fechar período":
          - /url: /gestao/tesouraria/prestacao-contas
          - text: "4"
          - strong: Prestações de contas abertas
          - text: fechamento do período em andamento Fechar período
        - link "2 Relatórios aguardando conferência rotina formal das unidades Conferir":
          - /url: /gestao/relatorios
          - text: "2"
          - strong: Relatórios aguardando conferência
          - text: rotina formal das unidades Conferir
      - region "Acompanhar":
        - heading "Acompanhar" [level=3]
        - link "6 Solicitações aguardando decisão aguardando decisão da autoridade responsável Acompanhar":
          - /url: /gestao/solicitacoes?status=pendente
          - text: "6"
          - strong: Solicitações aguardando decisão
          - text: aguardando decisão da autoridade responsável Acompanhar
        - link "3 Documentos aguardando aprovação emissão liberada após aprovação da solicitação Ver documentos":
          - /url: /gestao/documentos?status=pendente
          - text: "3"
          - strong: Documentos aguardando aprovação
          - text: emissão liberada após aprovação da solicitação Ver documentos
        - link "5 Avisos com baixa confirmação de leitura leitura abaixo de 50% dos destinatários Ver alcance":
          - /url: /gestao/avisos?ciencia=baixa
          - text: "5"
          - strong: Avisos com baixa confirmação de leitura
          - text: leitura abaixo de 50% dos destinatários Ver alcance
    - region "Rotina da semana":
      - region "Aniversariantes":
        - heading "Aniversariantes" [level=2]
        - paragraph: Esta semana
        - text: "4"
        - link "SB Sônia Regina Batista Igreja de Vila Constância 04/12":
          - /url: /gestao/pessoas
          - text: SB Sônia Regina Batista Igreja de Vila Constância
          - time: 04/12
        - link "MR Maria Fernanda Ribeiro Igreja de Vila Constância 05/12":
          - /url: /gestao/pessoas
          - text: MR Maria Fernanda Ribeiro Igreja de Vila Constância
          - time: 05/12
        - link "AB Anderson Luiz Barbosa Igreja Monte Horebe 05/12":
          - /url: /gestao/pessoas
          - text: AB Anderson Luiz Barbosa Igreja Monte Horebe
          - time: 05/12
        - link "MT Marcos T. Igreja de Vila Constância 08/12":
          - /url: /gestao/pessoas
          - text: MT Marcos T. Igreja de Vila Constância
          - time: 08/12
      - region "Acompanhamento":
        - heading "Acompanhamento" [level=2]
        - link "Batismo 2 candidaturas em preparação 0 aptos · próxima edição em 28/02":
          - /url: /gestao/batismo
          - text: Batismo
          - strong: 2 candidaturas em preparação
          - text: 0 aptos · próxima edição em 28/02
        - 'link "Escalas 2 escalas publicadas próxima: Culto de celebração, 06/12"':
          - /url: /gestao/escalas
          - text: Escalas
          - strong: 2 escalas publicadas
          - text: "próxima: Culto de celebração, 06/12"
        - link "Aviso Escala de domingo publicada publicado em 04/12 · leitura de 72%":
          - /url: /gestao/avisos
          - text: Aviso
          - strong: Escala de domingo publicada
          - text: publicado em 04/12 · leitura de 72%
  - complementary "Agenda da semana":
    - region "Agenda":
      - heading "Agenda" [level=2]
      - paragraph: 3–9 de dezembro
      - link "Agenda completa":
        - /url: /gestao/agenda
      - group "Filtrar compromissos por dia":
        - button "qui, dia 3, sem compromissos":
          - text: qui
          - strong: "3"
        - button "sex, dia 4, sem compromissos":
          - text: sex
          - strong: "4"
        - button "sáb, dia 5, sem compromissos":
          - text: sáb
          - strong: "5"
        - button "dom, dia 6, 6 compromissos":
          - text: dom
          - strong: "6"
          - text: "6"
        - button "seg, dia 7, sem compromissos":
          - text: seg
          - strong: "7"
        - button "ter, dia 8, 2 compromissos":
          - text: ter
          - strong: "8"
          - text: "2"
        - button "qua, dia 9, 3 compromissos":
          - text: qua
          - strong: "9"
          - text: "3"
      - heading "Domingo" [level=3]
      - time: 06/12
      - link "09:00 Escola bíblica dominical Igreja de Vila Constância":
        - /url: /gestao/agenda
        - text: 09:00
        - strong: Escola bíblica dominical
        - text: Igreja de Vila Constância
      - link "09:00 Escola bíblica dominical":
        - /url: /gestao/agenda
        - text: 09:00
        - strong: Escola bíblica dominical
      - link "09:00 Escola bíblica dominical Sede Setorial Cidade Ademar":
        - /url: /gestao/agenda
        - text: 09:00
        - strong: Escola bíblica dominical
        - text: Sede Setorial Cidade Ademar
      - link "09:00 Santa Ceia Igreja de Vila Constância":
        - /url: /gestao/agenda
        - text: 09:00
        - strong: Santa Ceia
        - text: Igreja de Vila Constância
      - link "18:00 Culto de celebração":
        - /url: /gestao/agenda
        - text: 18:00
        - strong: Culto de celebração
      - link "18:00 Culto de celebração Igreja de Vila Constância":
        - /url: /gestao/agenda
        - text: 18:00
        - strong: Culto de celebração
        - text: Igreja de Vila Constância
      - heading "Terça-feira" [level=3]
      - time: 08/12
      - link "19:30 Reunião de líderes do setor Sede Setorial Cidade Ademar":
        - /url: /gestao/agenda
        - text: 19:30
        - strong: Reunião de líderes do setor
        - text: Sede Setorial Cidade Ademar
- button "Abrir contexto de demonstração": Contexto
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test';
  2  | import { chooseSimulation, loginAs } from './helpers';
  3  | 
  4  | test.describe('paleta de comando e simulação de estados', () => {
  5  |   test('paleta abre com botão, filtra pessoas e navega para páginas', async ({ page }) => {
  6  |     await page.goto('/gestao/inicio');
  7  |     await page.getByRole('button', { name: /Buscar/ }).click();
  8  |     await expect(page.getByRole('dialog', { name: 'Buscar' })).toBeVisible();
  9  | 
  10 |     await page.getByLabel('Buscar página, pessoa ou ação').fill('maria');
  11 |     await expect(page.getByRole('button', { name: /Maria Fernanda Ribeiro/ }).first()).toBeVisible();
  12 |     await page.getByRole('button', { name: /Maria Fernanda Ribeiro/ }).first().click();
  13 |     await expect(page).toHaveURL(/\/gestao\/pessoas/);
  14 |     await expect(page.getByRole('dialog', { name: 'Ficha da pessoa' })).toBeVisible();
  15 |     await expect(page.getByRole('dialog', { name: 'Ficha da pessoa' }).getByText('P-0001')).toBeVisible();
  16 |     await page.keyboard.press('Escape');
  17 |     await expect(page.getByRole('dialog', { name: 'Ficha da pessoa' })).toHaveCount(0);
  18 | 
  19 |     await page.getByRole('button', { name: /Buscar/ }).click();
  20 |     await page.getByLabel('Buscar página, pessoa ou ação').fill('tesouraria');
  21 |     await expect(page.getByRole('button', { name: /Painel financeiro|Lançamentos/ }).first()).toBeVisible();
  22 |     await page.keyboard.press('Escape');
  23 |     await expect(page.getByRole('dialog')).toHaveCount(0);
  24 |   });
  25 | 
  26 |   test('modo erro mostra banner com retry e esvazia coleções; modo vazio mostra estado vazio', async ({ page }) => {
  27 |     await page.goto('/gestao/pessoas');
  28 |     await expect(page.locator('tbody tr')).toHaveCount(35);
  29 | 
  30 |     await chooseSimulation(page, 'erro');
  31 |     await expect(page.getByRole('alert')).toContainText('Não foi possível carregar os dados.');
  32 |     await expect(page.locator('tbody tr')).toHaveCount(1);
  33 |     await expect(page.locator('tbody tr')).toContainText(/Nenhuma pessoa|estado vazio|nenhum resultado/i);
  34 | 
  35 |     await page.getByRole('button', { name: 'Tentar novamente' }).click();
  36 |     await expect(page.locator('tbody tr')).toHaveCount(35);
  37 | 
  38 |     await chooseSimulation(page, 'vazio');
  39 |     await expect(page.locator('tbody tr')).toHaveCount(1);
  40 |     await expect(page.getByText(/Nenhuma pessoa|estado vazio/i).first()).toBeVisible();
  41 |     await chooseSimulation(page, 'normal');
  42 |   });
  43 | 
  44 |   test('modo lento exibe skeleton durante a latência fictícia', async ({ page }) => {
  45 |     await page.goto('/gestao/inicio');
  46 |     await chooseSimulation(page, 'lento');
  47 |     await expect(page.getByLabel('Carregando dados')).toBeVisible();
  48 |     await expect(page.getByText('Carregando dados…')).toBeVisible();
  49 |     await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 5000 });
  50 |   });
  51 | 
  52 |   test('edição de lançamento altera descrição e valor em memória', async ({ page }) => {
  53 |     await loginAs(page, 'tesouraria-local');
  54 |     await page.goto('/gestao/tesouraria/lancamentos');
  55 |     const row = page.locator('tbody tr', { hasText: 'L-501' });
  56 |     await row.getByRole('button', { name: 'Editar' }).click();
  57 |     await expect(page.getByText(/Edição de L-501/)).toBeVisible();
  58 | 
  59 |     await page.locator('#tx-description').fill('Contribuição editada E2E');
  60 |     await page.locator('#tx-value').fill('2500');
  61 |     await page.getByRole('button', { name: 'Salvar alterações' }).click();
  62 |     await expect(page.getByText(/Lançamento L-501 atualizado/).first()).toBeVisible();
  63 |     await expect(page.locator('tbody tr', { hasText: 'Contribuição editada E2E' })).toBeVisible();
  64 |   });
  65 | 
  66 |   test('home mostra pendências operacionais e agenda da semana', async ({ page }) => {
  67 |     await page.goto('/gestao/inicio');
  68 |     await expect(page.getByRole('heading', { name: 'Pendências' })).toBeVisible();
  69 |     await expect(page.getByRole('heading', { name: 'Agenda' })).toBeVisible();
> 70 |     await expect(page.locator('.pendency-list').getByText(/Solicitações aguardando atendimento/)).toBeVisible();
     |                                                                                                   ^ Error: expect(locator).toBeVisible() failed
  71 |     await expect(page.getByText(/Culto de celebração/).first()).toBeVisible();
  72 |   });
  73 | 
  74 |   test('atalhos da home abrem fluxos e filtros operacionais correspondentes', async ({ page }) => {
  75 |     await loginAs(page, 'secretaria-local');
  76 |     await page.goto('/gestao/inicio');
  77 | 
  78 |     await page.getByRole('link', { name: /Cadastrar pessoa/ }).click();
  79 |     await expect(page).toHaveURL(/\/gestao\/pessoas\?acao=nova/);
  80 |     await expect(page.getByRole('dialog', { name: /Nova pessoa|Cadastrar pessoa/ })).toBeVisible();
  81 |     await page.keyboard.press('Escape');
  82 | 
  83 |     await page.goto('/gestao/inicio');
  84 |     await page.locator('.pendency-item').first().click();
  85 |     await expect(page).toHaveURL(/\/gestao\/solicitacoes\?status=pendente/);
  86 |     await expect(page.locator('.filter-trigger--active', { hasText: 'Situação' })).toBeVisible();
  87 |   });
  88 | });
  89 | 
```