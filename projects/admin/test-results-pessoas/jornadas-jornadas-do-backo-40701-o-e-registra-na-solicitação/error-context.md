# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: jornadas.spec.ts >> jornadas do backoffice mockado >> 7.1 — devolução exige motivo e registra na solicitação
- Location: e2e/jornadas.spec.ts:30:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('tbody tr').filter({ hasText: 'S-1042' }).getByRole('button', { name: 'Devolver' })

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
          - img "Assembleia de Deus em São Paulo — Ministério do Belém" [ref=f1e9]
        - navigation [ref=f1e10]:
          - generic [ref=f1e11]:
            - heading "Principal" [level=2] [ref=f1e12]
            - link "Início" [ref=f1e13] [cursor=pointer]:
              - /url: /gestao/inicio
          - generic [ref=f1e18]:
            - heading "Secretaria" [level=2] [ref=f1e19]
            - link "Pessoas" [ref=f1e20] [cursor=pointer]:
              - /url: /gestao/pessoas
            - link "Solicitações" [ref=f1e27] [cursor=pointer]:
              - /url: /gestao/solicitacoes
            - link "Documentos" [ref=f1e32] [cursor=pointer]:
              - /url: /gestao/documentos
            - link "Batismo" [ref=f1e37] [cursor=pointer]:
              - /url: /gestao/batismo
          - generic [ref=f1e42]:
            - heading "Operação" [level=2] [ref=f1e43]
            - link "Agenda" [ref=f1e44] [cursor=pointer]:
              - /url: /gestao/agenda
            - link "Grupos" [ref=f1e48] [cursor=pointer]:
              - /url: /gestao/grupos
            - link "EBD" [ref=f1e55] [cursor=pointer]:
              - /url: /gestao/ebd
            - link "Avisos" [ref=f1e59] [cursor=pointer]:
              - /url: /gestao/avisos
          - generic [ref=f1e64]:
            - heading "Administração" [level=2] [ref=f1e65]
            - link "Unidades" [ref=f1e66] [cursor=pointer]:
              - /url: /gestao/estrutura/unidades
            - link "Acessos" [ref=f1e72] [cursor=pointer]:
              - /url: /gestao/estrutura/acessos
            - link "Relatórios" [ref=f1e77] [cursor=pointer]:
              - /url: /gestao/relatorios
        - generic [ref=f1e81]:
          - generic [ref=f1e82]: Perfil
          - strong [ref=f1e83]: Secretaria · Sede Setorial
      - generic [ref=f1e84]:
        - banner [ref=f1e85]:
          - button "Sede Setorial Cidade Ademar Setor 8" [ref=f1e88] [cursor=pointer]:
            - generic [ref=f1e89]:
              - generic [ref=f1e90]: Sede Setorial Cidade Ademar
              - generic [ref=f1e91]: Setor 8
          - button "Buscar página, pessoa ou ação" [ref=f1e94] [cursor=pointer]:
            - generic [ref=f1e98]: Buscar página, pessoa ou ação…
            - generic [ref=f1e99]: ⌘K
          - button "Abrir menu da conta de Lucas Martinelli" [ref=f1e101] [cursor=pointer]:
            - generic [ref=f1e102]:
              - strong [ref=f1e103]: Lucas Martinelli
              - generic [ref=f1e104]: Secretaria
            - generic [aria-hidden] [ref=f1e105]: LM
        - main [ref=f1e108]:
          - generic [ref=f1e109]:
            - generic "Solicitações" [ref=f1e110]:
              - generic [ref=f1e112]:
                - heading "Solicitações" [level=1] [ref=f1e113]
                - paragraph [ref=f1e114]: 5 em andamento · todas requerem sua ação.
            - tablist "Visões operacionais" [ref=f1e115]:
              - tab "Em andamento 5" [selected] [ref=f1e116] [cursor=pointer]:
                - generic [ref=f1e117]: Em andamento
                - generic [ref=f1e118]: "5"
              - tab "Requerem minha ação 5" [ref=f1e119] [cursor=pointer]:
                - generic [ref=f1e120]: Requerem minha ação
                - generic [ref=f1e121]: "5"
              - tab "Aguardando terceiros 0" [ref=f1e122] [cursor=pointer]:
                - generic [ref=f1e123]: Aguardando terceiros
                - generic [ref=f1e124]: "0"
              - tab "Aprovadas 0" [ref=f1e125] [cursor=pointer]:
                - generic [ref=f1e126]: Aprovadas
                - generic [ref=f1e127]: "0"
              - tab "Devolvidas 1" [ref=f1e128] [cursor=pointer]:
                - generic [ref=f1e129]: Devolvidas
                - generic [ref=f1e130]: "1"
              - tab "Todas 6" [ref=f1e131] [cursor=pointer]:
                - generic [ref=f1e132]: Todas
                - generic [ref=f1e133]: "6"
            - generic "Busca e filtros" [ref=f1e134]:
              - searchbox "Buscar solicitações" [ref=f1e136]
              - generic [ref=f1e137]:
                - button "Tipo" [ref=f1e138] [cursor=pointer]:
                  - text: Tipo
                  - generic [aria-hidden] [ref=f1e139]: 
                - button "Situação" [ref=f1e140] [cursor=pointer]:
                  - text: Situação
                  - generic [aria-hidden] [ref=f1e141]: 
                - button "Etapa" [ref=f1e142] [cursor=pointer]:
                  - text: Etapa
                  - generic [aria-hidden] [ref=f1e143]: 
                - button "Responsável" [ref=f1e144] [cursor=pointer]:
                  - text: Responsável
                  - generic [aria-hidden] [ref=f1e145]: 
                - button "Período" [ref=f1e146] [cursor=pointer]:
                  - text: Período
                  - generic [aria-hidden] [ref=f1e147]: 
              - button "Mais recentes" [ref=f1e148] [cursor=pointer]
              - generic [ref=f1e150]: 5 de 6 solicitações
            - region "Lista de solicitações" [ref=f1e151]:
              - table [ref=f1e152]:
                - rowgroup [ref=f1e153]:
                  - row [ref=f1e154]:
                    - columnheader "Solicitação" [ref=f1e155]
                    - columnheader "Etapa atual" [ref=f1e156]
                    - columnheader "Abertura" [ref=f1e157]
                    - columnheader "Ações" [ref=f1e158]
                - rowgroup [ref=f1e159]:
                  - row [ref=f1e160] [cursor=pointer]:
                    - cell "Indicação ao ministério Tiago Henrique Ferreira S-1046 · Igreja Betel" [ref=f1e161]:
                      - generic [ref=f1e167]:
                        - strong [ref=f1e168]: Indicação ao ministério
                        - generic [ref=f1e169]: Tiago Henrique Ferreira
                        - generic [ref=f1e170]: S-1046 · Igreja Betel
                    - cell "Em análise na Igreja de origem Requer sua ação" [ref=f1e171]:
                      - generic [ref=f1e172]:
                        - generic [ref=f1e173]: Em análise na Igreja de origem
                        - generic [ref=f1e175]: Requer sua ação
                    - cell "02/12 2026" [ref=f1e176]:
                      - time [ref=f1e177]: 02/12
                      - generic [ref=f1e178]: "2026"
                    - cell [ref=f1e179]:
                      - generic [ref=f1e180]:
                        - button "Conferir origem" [ref=f1e183]
                        - button "Abrir detalhes de Indicação ao ministério de Tiago Henrique Ferreira" [ref=f1e185]
                  - row [ref=f1e188] [cursor=pointer]:
                    - cell "Ata de batismo Marcos Vinícius Teles S-1045 · Igreja de Vila Constância" [ref=f1e189]:
                      - generic [ref=f1e195]:
                        - strong [ref=f1e196]: Ata de batismo
                        - generic [ref=f1e197]: Marcos Vinícius Teles
                        - generic [ref=f1e198]: S-1045 · Igreja de Vila Constância
                    - cell "Em análise na Igreja de origem Requer sua ação" [ref=f1e199]:
                      - generic [ref=f1e200]:
                        - generic [ref=f1e201]: Em análise na Igreja de origem
                        - generic [ref=f1e203]: Requer sua ação
                    - cell "01/12 2026" [ref=f1e204]:
                      - time [ref=f1e205]: 01/12
                      - generic [ref=f1e206]: "2026"
                    - cell [ref=f1e207]:
                      - generic [ref=f1e208]:
                        - button "Aprovar" [ref=f1e211]
                        - button "Abrir detalhes de Ata de batismo de Marcos Vinícius Teles" [ref=f1e213]
                  - row [ref=f1e216] [cursor=pointer]:
                    - cell "Declaração de vínculo João Pedro Santos S-1043 · Igreja de Vila Constância" [ref=f1e217]:
                      - generic [ref=f1e224]:
                        - strong [ref=f1e225]: Declaração de vínculo
                        - generic [ref=f1e226]: João Pedro Santos
                        - generic [ref=f1e227]: S-1043 · Igreja de Vila Constância
                    - cell "Em análise na Igreja de origem Requer sua ação" [ref=f1e228]:
                      - generic [ref=f1e229]:
                        - generic [ref=f1e230]: Em análise na Igreja de origem
                        - generic [ref=f1e232]: Requer sua ação
                    - cell "30/11 2026" [ref=f1e233]:
                      - time [ref=f1e234]: 30/11
                      - generic [ref=f1e235]: "2026"
                    - cell [ref=f1e236]:
                      - generic [ref=f1e237]:
                        - button "Aprovar" [ref=f1e240]
                        - button "Abrir detalhes de Declaração de vínculo de João Pedro Santos" [ref=f1e242]
                  - row [ref=f1e245] [cursor=pointer]:
                    - cell "Carta de transferência Maria Fernanda Ribeiro S-1042 · Igreja de Vila Constância → Igreja Monte Horebe" [ref=f1e246]:
                      - generic [ref=f1e252]:
                        - strong [ref=f1e253]: Carta de transferência
                        - generic [ref=f1e254]: Maria Fernanda Ribeiro
                        - generic [ref=f1e255]: S-1042 · Igreja de Vila Constância → Igreja Monte Horebe
                    - cell "Em análise na Igreja de origem Requer sua ação" [ref=f1e256]:
                      - generic [ref=f1e257]:
                        - generic [ref=f1e258]: Em análise na Igreja de origem
                        - generic [ref=f1e260]: Requer sua ação
                    - cell "29/11 2026" [ref=f1e261]:
                      - time [ref=f1e262]: 29/11
                      - generic [ref=f1e263]: "2026"
                    - cell [ref=f1e264]:
                      - generic [ref=f1e265]:
                        - button "Aprovar origem" [ref=f1e268]
                        - button "Abrir detalhes de Carta de transferência de Maria Fernanda Ribeiro" [ref=f1e270]
                  - row [ref=f1e273] [cursor=pointer]:
                    - cell "Indicação ao ministério Solange Aparecida Diniz S-1047 · Igreja Betel" [ref=f1e274]:
                      - generic [ref=f1e280]:
                        - strong [ref=f1e281]: Indicação ao ministério
                        - generic [ref=f1e282]: Solange Aparecida Diniz
                        - generic [ref=f1e283]: S-1047 · Igreja Betel
                    - cell "Aguardando parecer da Sede Setorial Requer sua ação" [ref=f1e284]:
                      - generic [ref=f1e285]:
                        - generic [ref=f1e286]: Aguardando parecer da Sede Setorial
                        - generic [ref=f1e288]: Requer sua ação
                    - cell "24/11 2026" [ref=f1e289]:
                      - time [ref=f1e290]: 24/11
                      - generic [ref=f1e291]: "2026"
                    - cell [ref=f1e292]:
                      - generic [ref=f1e293]:
                        - button "Registrar parecer" [ref=f1e296]
                        - button "Abrir detalhes de Indicação ao ministério de Solange Aparecida Diniz" [ref=f1e298]
  - generic:
    - generic "Notificações"
  - button "Abrir contexto de demonstração" [ref=f1e301] [cursor=pointer]:
    - generic [ref=f1e303]: Contexto
```

# Test source

```ts
  1   | import { expect, test } from '@playwright/test';
  2   | import { loginAs } from './helpers';
  3   | 
  4   | test.describe('jornadas do backoffice mockado', () => {
  5   |   test('7.1 — secretaria: da ficha da pessoa à solicitação aprovada com documento emitido', async ({ page }) => {
  6   |     await loginAs(page, 'secretaria-setorial');
  7   |     await page.goto('/gestao/pessoas');
  8   |     await page.getByRole('button', { name: 'Maria Fernanda Ribeiro' }).click();
  9   |     await expect(page.getByRole('dialog', { name: 'Ficha da pessoa' })).toBeVisible();
  10  |     await expect(page.getByRole('heading', { name: 'Solicitações' })).toBeVisible();
  11  | 
  12  |     await page.getByRole('button', { name: 'Iniciar solicitação/documento' }).click();
  13  |     await page.locator('#request-type').selectOption('Declaração de vínculo');
  14  |     await page.locator('#request-detail').fill('Declaração para conferência cadastral E2E.');
  15  |     await page.getByRole('button', { name: 'Abrir solicitação' }).click();
  16  |     await expect(page.getByText(/Solicitação S-.* aberta/).first()).toBeVisible();
  17  | 
  18  |     await page.getByRole('link', { name: 'Solicitações', exact: true }).click();
  19  |     const row = page.locator('tbody tr', { hasText: 'Declaração de vínculo' }).filter({ hasText: 'Maria Fernanda Ribeiro' }).first();
  20  |     await expect(row).toBeVisible();
  21  |     await expect(row.getByText('Em análise na Igreja de origem')).toBeVisible();
  22  | 
  23  |     await row.getByRole('button', { name: 'Aprovar' }).click();
  24  |     await expect(page.getByText(/Solicitação S-.* aprovada/).first()).toBeVisible();
  25  | 
  26  |     await page.getByRole('link', { name: 'Documentos', exact: true }).click();
  27  |     const documentRow = page.locator('tbody tr', { hasText: 'Declaração de vínculo' }).filter({ hasText: 'Maria Fernanda Ribeiro' }).first();
  28  |     await expect(documentRow.getByText('Aguardando emissão')).toBeVisible();
  29  |     await documentRow.getByRole('button', { name: 'Emitir' }).click();
  30  |     await expect(documentRow.getByText('Emitido')).toBeVisible();
  31  |     await expect(documentRow.getByText(/DV-2026\//)).toBeVisible();
  32  |   });
  33  | 
> 34  |   test('7.1 — devolução exige motivo e registra na solicitação', async ({ page }) => {
      |                                                         ^ Error: locator.click: Test timeout of 30000ms exceeded.
  35  |     await loginAs(page, 'secretaria-setorial');
  36  |     await page.goto('/gestao/solicitacoes');
  37  |     const row = page.locator('tbody tr', { hasText: 'S-1042' });
  38  |     await row.getByRole('button', { name: /Abrir detalhes/ }).click();
  39  |     await page.getByRole('button', { name: 'Devolver' }).click();
  40  |     await page.locator('#return-reason').fill('Falta comprovante de endereço.');
  41  |     await page.getByRole('button', { name: 'Confirmar devolução' }).click();
  42  |     await expect(row.getByText('Devolvida para complementação')).toBeVisible();
  43  |     await row.getByRole('button', { name: /Abrir detalhes/ }).click();
  44  |     await expect(page.getByText('Falta comprovante de endereço.')).toBeVisible();
  45  |   });
  46  | 
  47  |   test('7.3 — líder substitui participante escolhendo substituto e publica rascunho', async ({ page }) => {
  48  |     await page.goto('/gestao/escalas');
  49  | 
  50  |     const row = page.locator('tbody tr', { hasText: 'ES-902' });
  51  |     await row.getByRole('button', { name: 'Detalhe' }).click();
  52  |     await expect(page.getByText('Outras atribuições do mesmo evento')).toBeVisible();
  53  | 
  54  |     await page.locator('#substitute-select').selectOption('P-0001');
  55  |     await page.getByRole('button', { name: 'Substituir participante' }).click();
  56  |     await expect(page.getByText(/substituído por Maria Fernanda Ribeiro/).first()).toBeVisible();
  57  | 
  58  |     await page.keyboard.press('Escape');
  59  |     const draft = page.locator('tbody tr', { hasText: 'ES-905' });
  60  |     await expect(draft.getByText('rascunho')).toBeVisible();
  61  |     await draft.getByRole('button', { name: 'Detalhe' }).click();
  62  |     await page.getByRole('button', { name: 'Publicar escala' }).click();
  63  |     await expect(page.getByText(/Escala ES-.* publicada/).first()).toBeVisible();
  64  |   });
  65  | 
  66  |   test('7.4 — tesouraria cria, confirma, filtra e estorna lançamento', async ({ page }) => {
  67  |     await loginAs(page, 'tesouraria-setorial');
  68  |     await page.goto('/gestao/tesouraria/lancamentos');
  69  |     await expect(page.locator('tbody tr')).toHaveCount(9);
  70  | 
  71  |     await page.getByRole('button', { name: 'Novo lançamento' }).click();
  72  |     await page.locator('#tx-description').fill('Oferta E2E');
  73  |     await page.locator('#tx-value').fill('250');
  74  |     await page.getByRole('button', { name: 'Criar lançamento' }).click();
  75  |     await expect(page.locator('tbody tr')).toHaveCount(10);
  76  | 
  77  |     const created = page.locator('tbody tr', { hasText: 'Oferta E2E' });
  78  |     await created.getByRole('button', { name: 'Confirmar' }).click();
  79  |     await expect(page.getByText(/Lançamento L-.* conciliado/).first()).toBeVisible();
  80  |     await expect(created.getByText('conciliado')).toBeVisible();
  81  | 
  82  |     await created.getByRole('button', { name: 'Estornar' }).click();
  83  |     await page.locator('#estorno-motivo').fill('Lançamento registrado em duplicidade no culto.');
  84  |     await page.getByRole('button', { name: 'Confirmar estorno' }).click();
  85  |     await expect(created.getByText('estornado', { exact: true })).toBeVisible();
  86  | 
  87  |     const filters = page.locator('.filters', { hasText: 'Período' });
  88  |     await filters.locator('select').first().selectOption('2026-11');
  89  |     await expect(page.locator('tbody tr')).toHaveCount(6);
  90  |   });
  91  | 
  92  |   test('7.5 — administração concede com prévia de menu e registra trilha', async ({ page }) => {
  93  |     await page.goto('/gestao/estrutura/acessos');
  94  |     await page.getByRole('button', { name: 'Conceder papel' }).click();
  95  | 
  96  |     await page.locator('#grant-person').selectOption('P-0001');
  97  |     await page.locator('#grant-role').selectOption('TESOUREIRO');
  98  | 
  99  |     const preview = page.locator('.preview');
  100 |     await expect(preview.getByText('Tesouraria', { exact: true })).toBeVisible();
  101 |     await expect(preview.getByText(/Cargo eclesiástico declarado:/)).toBeVisible();
  102 | 
  103 |     await page.getByRole('button', { name: 'Confirmar concessão' }).click();
  104 |     await expect(page.getByText('Confirmo minha identidade')).toBeVisible();
  105 |     await page.getByText('Confirmo minha identidade').click();
  106 |     await page.getByRole('button', { name: 'Confirmar e executar' }).click();
  107 |     await expect(page.getByText(/Acesso AC-.* concedido/).first()).toBeVisible();
  108 |     await expect(page.locator('.audit-event', { hasText: 'Concessão de acesso' })).toBeVisible();
  109 | 
  110 |     const grantRow = page.locator('tbody tr', { hasText: 'Maria Fernanda Ribeiro' }).first();
  111 |     await grantRow.getByRole('button', { name: 'Revogar' }).click();
  112 |     await page.getByText('Confirmo minha identidade').click();
  113 |     await page.getByRole('button', { name: 'Confirmar e executar' }).click();
  114 |     await expect(page.locator('.audit-event', { hasText: 'Revogação de acesso' })).toBeVisible();
  115 |   });
  116 | });
  117 | 
```