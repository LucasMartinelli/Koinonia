# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: simulacao.spec.ts >> paleta de comando e simulação de estados >> paleta abre com botão, filtra pessoas e navega para páginas
- Location: e2e/simulacao.spec.ts:5:3

# Error details

```
Error: locator.fill: Error: strict mode violation: getByLabel('Buscar página, pessoa ou ação') resolved to 2 elements:
    1) <button type="button" class="topbar-search" _ngcontent-ng-c1211086992="" aria-keyshortcuts="meta+k ctrl+k" aria-label="Buscar página, pessoa ou ação">…</button> aka getByRole('button', { name: 'Buscar página, pessoa ou ação' })
    2) <input type="text" class="palette__input" _ngcontent-ng-c1751243187="" aria-label="Buscar página, pessoa ou ação" placeholder="Buscar página, pessoa ou ação…"/> aka getByRole('textbox', { name: 'Buscar página, pessoa ou ação' })

Call log:
  - waiting for getByLabel('Buscar página, pessoa ou ação')

```

# Page snapshot

```yaml
- generic [ref=f1e2]:
  - generic [ref=f1e3]:
    - link "Pular para o conteúdo" [ref=f1e4] [cursor=pointer]:
      - /url: "#conteudo-principal"
    - generic [ref=f1e5]:
      - complementary "Navegação principal" [ref=f1e6]:
        - link [ref=f1e8] [cursor=pointer]:
          - /url: /gestao/inicio
          - strong [ref=f1e11]: Ministério do Belém
        - navigation [ref=f1e12]:
          - link "Início" [ref=f1e14] [cursor=pointer]:
            - /url: /gestao/inicio
          - generic [ref=f1e19]:
            - heading "Secretaria" [level=2] [ref=f1e20]
            - link "Pessoas" [ref=f1e21] [cursor=pointer]:
              - /url: /gestao/pessoas
            - link "Solicitações" [ref=f1e28] [cursor=pointer]:
              - /url: /gestao/solicitacoes
            - link "Documentos" [ref=f1e33] [cursor=pointer]:
              - /url: /gestao/documentos
            - link "Batismo" [ref=f1e38] [cursor=pointer]:
              - /url: /gestao/batismo
          - generic [ref=f1e43]:
            - heading "Operação" [level=2] [ref=f1e44]
            - link "Agenda" [ref=f1e45] [cursor=pointer]:
              - /url: /gestao/agenda
            - link "Grupos" [ref=f1e49] [cursor=pointer]:
              - /url: /gestao/grupos
            - link "Escalas" [ref=f1e56] [cursor=pointer]:
              - /url: /gestao/escalas
            - link "EBD" [ref=f1e61] [cursor=pointer]:
              - /url: /gestao/ebd
            - link "Avisos" [ref=f1e65] [cursor=pointer]:
              - /url: /gestao/avisos
          - generic [ref=f1e70]:
            - heading "Tesouraria" [level=2] [ref=f1e71]
            - link "Painel financeiro" [ref=f1e72] [cursor=pointer]:
              - /url: /gestao/tesouraria/painel
            - link "Lançamentos" [ref=f1e77] [cursor=pointer]:
              - /url: /gestao/tesouraria/lancamentos
            - link "Prestação de contas" [ref=f1e82] [cursor=pointer]:
              - /url: /gestao/tesouraria/prestacao-contas
          - generic [ref=f1e88]:
            - heading "Administração" [level=2] [ref=f1e89]
            - link "Unidades" [ref=f1e90] [cursor=pointer]:
              - /url: /gestao/estrutura/unidades
            - link "Acessos" [ref=f1e96] [cursor=pointer]:
              - /url: /gestao/estrutura/acessos
            - link "Relatórios" [ref=f1e101] [cursor=pointer]:
              - /url: /gestao/relatorios
      - generic [ref=f1e105]:
        - banner [ref=f1e106]:
          - button "Sede do Ministério Setor 01" [ref=f1e109] [cursor=pointer]:
            - generic [ref=f1e110]:
              - generic [ref=f1e111]: Sede do Ministério
              - generic [ref=f1e112]: Setor 01
          - button "Buscar página, pessoa ou ação" [ref=f1e115] [cursor=pointer]:
            - generic [ref=f1e119]: Buscar página, pessoa ou ação…
            - generic [ref=f1e120]: ⌘K
          - button "Abrir menu da conta de Lucas Martinelli" [ref=f1e122] [cursor=pointer]:
            - generic [ref=f1e123]:
              - strong [ref=f1e124]: Lucas Martinelli
              - generic [ref=f1e125]: Administração geral
            - generic [aria-hidden] [ref=f1e126]: LM
        - main [ref=f1e129]:
          - generic [ref=f1e130]:
            - generic [ref=f1e133]:
              - heading "Boa tarde" [level=1] [ref=f1e134]
              - paragraph [ref=f1e135]: quinta-feira, 3 de dezembro
            - generic [ref=f1e136]:
              - region "Área operacional" [ref=f1e138]:
                - navigation "Ações rápidas" [ref=f1e139]:
                  - link "Cadastrar pessoa" [ref=f1e140] [cursor=pointer]:
                    - /url: /gestao/pessoas?acao=nova
                    - generic [ref=f1e144]: Nova pessoa
                  - link "Consultar solicitações" [ref=f1e145] [cursor=pointer]:
                    - /url: /gestao/solicitacoes?status=pendente
                    - generic [ref=f1e149]: Solicitações
                  - link "Publicar aviso" [ref=f1e150] [cursor=pointer]:
                    - /url: /gestao/avisos?acao=novo
                    - generic [ref=f1e154]: Novo aviso
                - region "Governo da rede" [ref=f1e155]:
                  - generic [ref=f1e156]:
                    - generic [ref=f1e157]:
                      - heading "Governo da rede" [level=2] [ref=f1e158]
                      - paragraph [ref=f1e159]: Operação própria e igrejas vinculadas da Sede do Ministério
                    - generic [ref=f1e160]: 5 unidades com pendências
                  - generic [ref=f1e161]:
                    - link "0 trâmites sob decisão deste nível 6 em supervisão" [ref=f1e162] [cursor=pointer]:
                      - /url: /gestao/solicitacoes
                      - strong [ref=f1e163]: "0"
                      - generic [ref=f1e164]: trâmites sob decisão deste nível
                      - generic [ref=f1e165]: 6 em supervisão
                    - link "0 prestações para receber 0 em conferência" [ref=f1e166] [cursor=pointer]:
                      - /url: /gestao/tesouraria/prestacao-contas
                      - strong [ref=f1e167]: "0"
                      - generic [ref=f1e168]: prestações para receber
                      - generic [ref=f1e169]: 0 em conferência
                    - link "2 relatórios aguardando conferência 1 devolvidos às unidades" [ref=f1e170] [cursor=pointer]:
                      - /url: /gestao/relatorios
                      - strong [ref=f1e171]: "2"
                      - generic [ref=f1e172]: relatórios aguardando conferência
                      - generic [ref=f1e173]: 1 devolvidos às unidades
                    - link "2 igrejas com envio incompleto cobertura média 33%" [ref=f1e174] [cursor=pointer]:
                      - /url: /gestao/relatorios
                      - strong [ref=f1e175]: "2"
                      - generic [ref=f1e176]: igrejas com envio incompleto
                      - generic [ref=f1e177]: cobertura média 33%
                  - generic "Pendências por unidade" [ref=f1e178]:
                    - generic [ref=f1e179]:
                      - generic [ref=f1e180]: Igreja Betel
                      - generic [ref=f1e181]: 2 solicitações · prestação em conferência · 1 relatório
                    - generic [ref=f1e182]:
                      - generic [ref=f1e183]: Igreja de Vila Constância
                      - generic [ref=f1e184]: 3 solicitações · prestação aberta · 1 relatório
                    - generic [ref=f1e185]:
                      - generic [ref=f1e186]: Sede Setorial Cidade Ademar
                      - generic [ref=f1e187]: prestação enviada · 2 relatórios
                    - generic [ref=f1e188]:
                      - generic [ref=f1e189]: Igreja Monte Horebe
                      - generic [ref=f1e190]: prestação aberta · 1 relatório
                    - generic [ref=f1e191]:
                      - generic [ref=f1e192]: Igreja Nova Aliança
                      - generic [ref=f1e193]: prestação aberta · 1 relatório
                - region "Pendências" [ref=f1e194]:
                  - generic [ref=f1e195]:
                    - heading "Pendências" [level=2] [ref=f1e197]
                    - generic [ref=f1e198]: 38 itens
                  - generic [ref=f1e199]:
                    - region "Para agir" [ref=f1e200]:
                      - heading "Para agir" [level=3] [ref=f1e201]
                      - generic [ref=f1e202]:
                        - link "6 Solicitações aguardando atendimento mais antiga em 18/11 Atender" [ref=f1e203] [cursor=pointer]:
                          - /url: /gestao/solicitacoes?status=pendente
                          - generic [ref=f1e204]: "6"
                          - generic [ref=f1e205]:
                            - strong [ref=f1e206]: Solicitações aguardando atendimento
                            - generic [ref=f1e207]: mais antiga em 18/11
                          - generic [ref=f1e208]: Atender
                        - link "1 Solicitação devolvida para correção ajustar informações e reencaminhar Corrigir" [ref=f1e212] [cursor=pointer]:
                          - /url: /gestao/solicitacoes?status=devolvida
                          - generic [ref=f1e213]: "1"
                          - generic [ref=f1e214]:
                            - strong [ref=f1e215]: Solicitação devolvida para correção
                            - generic [ref=f1e216]: ajustar informações e reencaminhar
                          - generic [ref=f1e217]: Corrigir
                        - link "12 Cadastros com informações incompletas nascimento ou contato aguardando revisão Revisar" [ref=f1e221] [cursor=pointer]:
                          - /url: /gestao/pessoas?completude=pendente
                          - generic [ref=f1e222]: "12"
                          - generic [ref=f1e223]:
                            - strong [ref=f1e224]: Cadastros com informações incompletas
                            - generic [ref=f1e225]: nascimento ou contato aguardando revisão
                          - generic [ref=f1e226]: Revisar
                        - link "5 Lançamentos por conciliar bloqueia o fechamento da tesouraria Conciliar" [ref=f1e230] [cursor=pointer]:
                          - /url: /gestao/tesouraria/lancamentos
                          - generic [ref=f1e231]: "5"
                          - generic [ref=f1e232]:
                            - strong [ref=f1e233]: Lançamentos por conciliar
                            - generic [ref=f1e234]: bloqueia o fechamento da tesouraria
                          - generic [ref=f1e235]: Conciliar
                        - link "4 Prestações de contas abertas fechamento do período em andamento Fechar período" [ref=f1e239] [cursor=pointer]:
                          - /url: /gestao/tesouraria/prestacao-contas
                          - generic [ref=f1e240]: "4"
                          - generic [ref=f1e241]:
                            - strong [ref=f1e242]: Prestações de contas abertas
                            - generic [ref=f1e243]: fechamento do período em andamento
                          - generic [ref=f1e244]: Fechar período
                        - link "2 Relatórios aguardando conferência rotina formal das unidades Conferir" [ref=f1e248] [cursor=pointer]:
                          - /url: /gestao/relatorios
                          - generic [ref=f1e249]: "2"
                          - generic [ref=f1e250]:
                            - strong [ref=f1e251]: Relatórios aguardando conferência
                            - generic [ref=f1e252]: rotina formal das unidades
                          - generic [ref=f1e253]: Conferir
                    - region "Acompanhar" [ref=f1e257]:
                      - heading "Acompanhar" [level=3] [ref=f1e258]
                      - generic [ref=f1e259]:
                        - link "3 Documentos aguardando aprovação emissão liberada após aprovação da solicitação Ver documentos" [ref=f1e260] [cursor=pointer]:
                          - /url: /gestao/documentos?status=pendente
                          - generic [ref=f1e261]: "3"
                          - generic [ref=f1e262]:
                            - strong [ref=f1e263]: Documentos aguardando aprovação
                            - generic [ref=f1e264]: emissão liberada após aprovação da solicitação
                          - generic [ref=f1e265]: Ver documentos
                        - link "5 Avisos com baixa confirmação de leitura leitura abaixo de 50% dos destinatários Ver alcance" [ref=f1e269] [cursor=pointer]:
                          - /url: /gestao/avisos?ciencia=baixa
                          - generic [ref=f1e270]: "5"
                          - generic [ref=f1e271]:
                            - strong [ref=f1e272]: Avisos com baixa confirmação de leitura
                            - generic [ref=f1e273]: leitura abaixo de 50% dos destinatários
                          - generic [ref=f1e274]: Ver alcance
                - region "Rotina da semana" [ref=f1e278]:
                  - region "Aniversariantes" [ref=f1e279]:
                    - generic [ref=f1e280]:
                      - generic [ref=f1e281]:
                        - heading "Aniversariantes" [level=2] [ref=f1e282]
                        - paragraph [ref=f1e283]: Esta semana
                      - generic [ref=f1e284]: "4"
                    - generic [ref=f1e285]:
                      - link "SB Sônia Regina Batista Igreja de Vila Constância 04/12" [ref=f1e286] [cursor=pointer]:
                        - /url: /gestao/pessoas
                        - generic [ref=f1e287]: SB
                        - generic [ref=f1e288]:
                          - generic [ref=f1e289]: Sônia Regina Batista
                          - generic [ref=f1e290]: Igreja de Vila Constância
                        - time [ref=f1e291]: 04/12
                      - link "MR Maria Fernanda Ribeiro Igreja de Vila Constância 05/12" [ref=f1e292] [cursor=pointer]:
                        - /url: /gestao/pessoas
                        - generic [ref=f1e293]: MR
                        - generic [ref=f1e294]:
                          - generic [ref=f1e295]: Maria Fernanda Ribeiro
                          - generic [ref=f1e296]: Igreja de Vila Constância
                        - time [ref=f1e297]: 05/12
                      - link "AB Anderson Luiz Barbosa Igreja Monte Horebe 05/12" [ref=f1e298] [cursor=pointer]:
                        - /url: /gestao/pessoas
                        - generic [ref=f1e299]: AB
                        - generic [ref=f1e300]:
                          - generic [ref=f1e301]: Anderson Luiz Barbosa
                          - generic [ref=f1e302]: Igreja Monte Horebe
                        - time [ref=f1e303]: 05/12
                      - link "MT Marcos T. Igreja de Vila Constância 08/12" [ref=f1e304] [cursor=pointer]:
                        - /url: /gestao/pessoas
                        - generic [ref=f1e305]: MT
                        - generic [ref=f1e306]:
                          - generic [ref=f1e307]: Marcos T.
                          - generic [ref=f1e308]: Igreja de Vila Constância
                        - time [ref=f1e309]: 08/12
                  - region "Acompanhamento" [ref=f1e310]:
                    - heading "Acompanhamento" [level=2] [ref=f1e313]
                    - generic [ref=f1e314]:
                      - link "Batismo 2 candidaturas em preparação 0 aptos · próxima edição em 28/02" [ref=f1e315] [cursor=pointer]:
                        - /url: /gestao/batismo
                        - generic [ref=f1e316]:
                          - generic [ref=f1e317]: Batismo
                          - strong [ref=f1e318]: 2 candidaturas em preparação
                          - generic [ref=f1e319]: 0 aptos · próxima edição em 28/02
                      - 'link "Escalas 2 escalas publicadas próxima: Culto de celebração, 06/12" [ref=f1e322] [cursor=pointer]':
                        - /url: /gestao/escalas
                        - generic [ref=f1e323]:
                          - generic [ref=f1e324]: Escalas
                          - strong [ref=f1e325]: 2 escalas publicadas
                          - generic [ref=f1e326]: "próxima: Culto de celebração, 06/12"
                      - link "Aviso Escala de domingo publicada publicado em 04/12 · leitura de 72%" [ref=f1e329] [cursor=pointer]:
                        - /url: /gestao/avisos
                        - generic [ref=f1e330]:
                          - generic [ref=f1e331]: Aviso
                          - strong [ref=f1e332]: Escala de domingo publicada
                          - generic [ref=f1e333]: publicado em 04/12 · leitura de 72%
              - complementary "Agenda da semana" [ref=f1e336]:
                - region "Agenda" [ref=f1e337]:
                  - generic [ref=f1e338]:
                    - generic [ref=f1e339]:
                      - heading "Agenda" [level=2] [ref=f1e340]
                      - paragraph [ref=f1e341]: 3–9 de dezembro
                    - link "Agenda completa" [ref=f1e342] [cursor=pointer]:
                      - /url: /gestao/agenda
                  - group "Filtrar compromissos por dia" [ref=f1e345]:
                    - button "qui, dia 3, sem compromissos" [ref=f1e346] [cursor=pointer]:
                      - generic [ref=f1e347]: qui
                      - strong [ref=f1e348]: "3"
                    - button "sex, dia 4, sem compromissos" [ref=f1e349] [cursor=pointer]:
                      - generic [ref=f1e350]: sex
                      - strong [ref=f1e351]: "4"
                    - button "sáb, dia 5, sem compromissos" [ref=f1e352] [cursor=pointer]:
                      - generic [ref=f1e353]: sáb
                      - strong [ref=f1e354]: "5"
                    - button "dom, dia 6, 6 compromissos" [ref=f1e355] [cursor=pointer]:
                      - generic [ref=f1e356]: dom
                      - strong [ref=f1e357]: "6"
                      - generic [ref=f1e358]: "6"
                    - button "seg, dia 7, sem compromissos" [ref=f1e359] [cursor=pointer]:
                      - generic [ref=f1e360]: seg
                      - strong [ref=f1e361]: "7"
                    - button "ter, dia 8, 2 compromissos" [ref=f1e362] [cursor=pointer]:
                      - generic [ref=f1e363]: ter
                      - strong [ref=f1e364]: "8"
                      - generic [ref=f1e365]: "2"
                    - button "qua, dia 9, 3 compromissos" [ref=f1e366] [cursor=pointer]:
                      - generic [ref=f1e367]: qua
                      - strong [ref=f1e368]: "9"
                      - generic [ref=f1e369]: "3"
                  - generic [ref=f1e370]:
                    - generic [ref=f1e371]:
                      - generic [ref=f1e372]:
                        - heading "Domingo" [level=3] [ref=f1e373]
                        - time [ref=f1e374]: 06/12
                      - generic [ref=f1e375]:
                        - link "09:00 Escola bíblica dominical Igreja de Vila Constância" [ref=f1e376] [cursor=pointer]:
                          - /url: /gestao/agenda
                          - generic [ref=f1e377]: 09:00
                          - generic [ref=f1e378]:
                            - strong [ref=f1e379]: Escola bíblica dominical
                            - generic [ref=f1e380]: Igreja de Vila Constância
                        - link "09:00 Escola bíblica dominical" [ref=f1e381] [cursor=pointer]:
                          - /url: /gestao/agenda
                          - generic [ref=f1e382]: 09:00
                          - strong [ref=f1e384]: Escola bíblica dominical
                        - link "09:00 Escola bíblica dominical Sede Setorial Cidade Ademar" [ref=f1e385] [cursor=pointer]:
                          - /url: /gestao/agenda
                          - generic [ref=f1e386]: 09:00
                          - generic [ref=f1e387]:
                            - strong [ref=f1e388]: Escola bíblica dominical
                            - generic [ref=f1e389]: Sede Setorial Cidade Ademar
                        - link "09:00 Santa Ceia Igreja de Vila Constância" [ref=f1e390] [cursor=pointer]:
                          - /url: /gestao/agenda
                          - generic [ref=f1e391]: 09:00
                          - generic [ref=f1e392]:
                            - strong [ref=f1e393]: Santa Ceia
                            - generic [ref=f1e394]: Igreja de Vila Constância
                        - link "18:00 Culto de celebração" [ref=f1e395] [cursor=pointer]:
                          - /url: /gestao/agenda
                          - generic [ref=f1e396]: 18:00
                          - strong [ref=f1e398]: Culto de celebração
                        - link "18:00 Culto de celebração Igreja de Vila Constância" [ref=f1e399] [cursor=pointer]:
                          - /url: /gestao/agenda
                          - generic [ref=f1e400]: 18:00
                          - generic [ref=f1e401]:
                            - strong [ref=f1e402]: Culto de celebração
                            - generic [ref=f1e403]: Igreja de Vila Constância
                    - generic [ref=f1e404]:
                      - generic [ref=f1e405]:
                        - heading "Terça-feira" [level=3] [ref=f1e406]
                        - time [ref=f1e407]: 08/12
                      - link "19:30 Reunião de líderes do setor Sede Setorial Cidade Ademar" [ref=f1e409] [cursor=pointer]:
                        - /url: /gestao/agenda
                        - generic [ref=f1e410]: 19:30
                        - generic [ref=f1e411]:
                          - strong [ref=f1e412]: Reunião de líderes do setor
                          - generic [ref=f1e413]: Sede Setorial Cidade Ademar
  - generic:
    - generic "Notificações"
  - button "Abrir contexto de demonstração" [ref=f1e414] [cursor=pointer]:
    - generic [ref=f1e416]: Contexto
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
> 10 |     await page.getByLabel('Buscar página, pessoa ou ação').fill('maria');
     |                                                            ^ Error: locator.fill: Error: strict mode violation: getByLabel('Buscar página, pessoa ou ação') resolved to 2 elements:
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
  70 |     await expect(page.locator('.pendency-list').getByText(/Solicitações aguardando atendimento/)).toBeVisible();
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