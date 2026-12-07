# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: jornadas.spec.ts >> jornadas do backoffice mockado >> 7.3 — líder substitui participante escolhendo substituto e publica rascunho
- Location: e2e/jornadas.spec.ts:40:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('tbody tr').filter({ hasText: 'ES-902' }).getByRole('button', { name: 'Detalhe' })

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e2]:
    - generic [ref=e3]:
      - link "Pular para o conteúdo" [ref=e4] [cursor=pointer]:
        - /url: "#conteudo-principal"
      - generic [ref=e5]:
        - complementary "Navegação principal" [ref=e6]:
          - link [ref=e8] [cursor=pointer]:
            - /url: /gestao/inicio
            - img "Assembleia de Deus em São Paulo — Ministério do Belém" [ref=e9]
          - navigation [ref=e10]:
            - generic [ref=e11]:
              - heading "Principal" [level=2] [ref=e12]
              - link "Início" [ref=e13] [cursor=pointer]:
                - /url: /gestao/inicio
            - generic [ref=e18]:
              - heading "Secretaria" [level=2] [ref=e19]
              - link "Pessoas" [ref=e20] [cursor=pointer]:
                - /url: /gestao/pessoas
              - link "Solicitações" [ref=e27] [cursor=pointer]:
                - /url: /gestao/solicitacoes
              - link "Documentos" [ref=e32] [cursor=pointer]:
                - /url: /gestao/documentos
              - link "Batismo" [ref=e37] [cursor=pointer]:
                - /url: /gestao/batismo
            - generic [ref=e42]:
              - heading "Operação" [level=2] [ref=e43]
              - link "Agenda" [ref=e44] [cursor=pointer]:
                - /url: /gestao/agenda
              - link "Grupos" [ref=e48] [cursor=pointer]:
                - /url: /gestao/grupos
              - link "Escalas" [ref=e55] [cursor=pointer]:
                - /url: /gestao/escalas
              - link "EBD" [ref=e60] [cursor=pointer]:
                - /url: /gestao/ebd
              - link "Avisos" [ref=e64] [cursor=pointer]:
                - /url: /gestao/avisos
            - generic [ref=e69]:
              - heading "Tesouraria" [level=2] [ref=e70]
              - link "Painel financeiro" [ref=e71] [cursor=pointer]:
                - /url: /gestao/tesouraria/painel
              - link "Lançamentos" [ref=e76] [cursor=pointer]:
                - /url: /gestao/tesouraria/lancamentos
              - link "Prestação de contas" [ref=e81] [cursor=pointer]:
                - /url: /gestao/tesouraria/prestacao-contas
            - generic [ref=e87]:
              - heading "Administração" [level=2] [ref=e88]
              - link "Unidades" [ref=e89] [cursor=pointer]:
                - /url: /gestao/estrutura/unidades
              - link "Acessos" [ref=e95] [cursor=pointer]:
                - /url: /gestao/estrutura/acessos
              - link "Relatórios" [ref=e100] [cursor=pointer]:
                - /url: /gestao/relatorios
          - generic [ref=e104]:
            - generic [ref=e105]: Perfil
            - strong [ref=e106]: Administração geral · Sede do Ministério
        - generic [ref=e107]:
          - banner [ref=e108]:
            - button "Sede do Ministério SETOR 1" [ref=e111] [cursor=pointer]:
              - generic [ref=e112]: Sede do Ministério
              - generic [ref=e114]: SETOR 1
            - button "Buscar página, pessoa ou ação… ⌘K" [ref=e115] [cursor=pointer]:
              - generic [ref=e119]: Buscar página, pessoa ou ação…
              - generic [ref=e120]: ⌘K
            - button "Abrir menu da conta" [ref=e122] [cursor=pointer]:
              - generic [ref=e123]:
                - strong [ref=e124]: Administração geral
                - generic [ref=e125]: Sede do Ministério
              - generic [aria-hidden] [ref=e126]: AG
          - main [ref=e129]:
            - generic [ref=e130]:
              - generic "Escalas" [ref=e131]:
                - generic [ref=e132]:
                  - generic [ref=e133]:
                    - heading "Escalas" [level=1] [ref=e134]
                    - paragraph [ref=e135]: Monte a escala do coletivo, publique para os participantes e acompanhe confirmações e substituições.
                  - button " Montar escala" [ref=e139] [cursor=pointer]:
                    - generic [ref=e140]: 
                    - generic [ref=e141]: Montar escala
              - generic [ref=e142]:
                - heading "Participação dos coletivos nos próximos cultos" [level=2] [ref=e143]
                - paragraph [ref=e144]: Leitura derivada das escalas publicadas e rascunhos. Nos cultos de domingo todos os grupos cantam — o que se escala é quem representa cada grupo (regente e vocais); exceções e eventos especiais são tratados pelo líder de cada grupo.
                - article [ref=e146]:
                  - strong [ref=e147]: Escola bíblica dominical
                  - generic [ref=e148]: 06/12/2026
                  - paragraph [ref=e149]:
                    - text: EBD — classe de adultos
                    - generic [ref=e150]: · 1/1 confirmadas
              - table [ref=e152]:
                - rowgroup [ref=e153]:
                  - row [ref=e154]:
                    - columnheader "ID" [ref=e155]
                    - columnheader "Data" [ref=e156]
                    - columnheader "Evento" [ref=e157]
                    - columnheader "Função" [ref=e158]
                    - columnheader "Pessoa" [ref=e159]
                    - columnheader "Status" [ref=e160]
                    - columnheader "Ações" [ref=e161]
                - rowgroup [ref=e162]:
                  - row [ref=e163]:
                    - cell "ES-906" [ref=e164]
                    - cell "06/12/2026" [ref=e165]
                    - cell [ref=e166]:
                      - strong [ref=e167]: Culto de celebração
                      - text: Sede do Ministério
                    - cell "Recepção" [ref=e168]
                    - cell "Cícero Botelho Reis" [ref=e169]
                    - cell "confirmada" [ref=e170]
                    - cell [ref=e174]:
                      - button "Detalhe" [ref=e177] [cursor=pointer]
                      - button "Confirmar" [disabled] [ref=e181]
                  - row [ref=e183]:
                    - cell "ES-930" [ref=e184]
                    - cell "06/12/2026" [ref=e185]
                    - cell [ref=e186]:
                      - strong [ref=e187]: Escola bíblica dominical
                      - text: Sede do Ministério
                    - cell "Professor" [ref=e188]
                    - cell "Ana Beatriz Souza" [ref=e189]
                    - cell "confirmada" [ref=e190]
                    - cell [ref=e194]:
                      - button "Detalhe" [ref=e197] [cursor=pointer]
                      - button "Confirmar" [disabled] [ref=e201]
    - generic:
      - generic "Notificações"
    - button "Abrir contexto de demonstração" [ref=e203] [cursor=pointer]:
      - generic [ref=e205]: Contexto
  - generic [ref=e208]:
    - generic [ref=e209]: "NG5002: Unexpected closing tag \"section\". It may happen when the tag has already been closed by another tag. For more info see https://www.w3.org/TR/html5/syntax.html#closing-elements-that-have-implied-end-tags"
    - generic [ref=e210]: /Users/lucasbuisamartinelli/Dev/Koinonia/projects/admin/src/app/features/grupos/grupos-page.ts:132:4
    - generic [ref=e211]: Click outside, press Esc key, or fix the code to dismiss.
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
  8   |     await page.locator('tbody tr', { hasText: 'P-0001' }).getByRole('button', { name: 'Ficha' }).click();
  9   |     await expect(page.getByText('Solicitações desta pessoa')).toBeVisible();
  10  | 
  11  |     await page.getByRole('button', { name: 'Iniciar solicitação/documento' }).click();
  12  |     await page.locator('#request-type').selectOption('Declaração de vínculo');
  13  |     await page.locator('#request-detail').fill('Declaração para conferência cadastral E2E.');
  14  |     await page.getByRole('button', { name: 'Abrir solicitação' }).click();
  15  |     await expect(page.getByText(/Solicitação S-.* aberta/).first()).toBeVisible();
  16  | 
  17  |     await page.getByRole('link', { name: 'Solicitações', exact: true }).click();
  18  |     const row = page.locator('tbody tr', { hasText: 'Declaração para conferência cadastral E2E.' });
  19  |     await expect(row).toBeVisible();
  20  |     await expect(row.getByText('pendente')).toBeVisible();
  21  | 
  22  |     await row.getByRole('button', { name: 'Aprovar' }).click();
  23  |     await expect(page.getByText(/Solicitação S-.* aprovada/).first()).toBeVisible();
  24  | 
  25  |     await page.getByRole('link', { name: 'Documentos', exact: true }).click();
  26  |     await expect(page.locator('tbody tr', { hasText: 'Declaração de vínculo' }).getByText('emitido').first()).toBeVisible();
  27  |   });
  28  | 
  29  |   test('7.1 — devolução exige motivo e registra na solicitação', async ({ page }) => {
  30  |     await loginAs(page, 'secretaria-setorial');
  31  |     await page.goto('/gestao/solicitacoes');
  32  |     const row = page.locator('tbody tr', { hasText: 'S-1042' });
  33  |     await row.getByRole('button', { name: 'Devolver' }).click();
  34  |     await page.locator('#return-reason').fill('Falta comprovante de endereço.');
  35  |     await page.getByRole('button', { name: 'Confirmar devolução' }).click();
  36  |     await expect(row.getByText('devolvida')).toBeVisible();
  37  |     await expect(page.getByText(/Devolução: Falta comprovante/)).toBeVisible();
  38  |   });
  39  | 
  40  |   test('7.3 — líder substitui participante escolhendo substituto e publica rascunho', async ({ page }) => {
  41  |     await page.goto('/gestao/escalas');
  42  | 
  43  |     const row = page.locator('tbody tr', { hasText: 'ES-902' });
> 44  |     await row.getByRole('button', { name: 'Detalhe' }).click();
      |                                                        ^ Error: locator.click: Test timeout of 30000ms exceeded.
  45  |     await expect(page.getByText('Outras atribuições do mesmo evento')).toBeVisible();
  46  | 
  47  |     await page.locator('#substitute-select').selectOption('P-0001');
  48  |     await page.getByRole('button', { name: 'Substituir participante' }).click();
  49  |     await expect(page.getByText(/substituído por Maria Fernanda Ribeiro/).first()).toBeVisible();
  50  | 
  51  |     await page.keyboard.press('Escape');
  52  |     const draft = page.locator('tbody tr', { hasText: 'ES-905' });
  53  |     await expect(draft.getByText('rascunho')).toBeVisible();
  54  |     await draft.getByRole('button', { name: 'Detalhe' }).click();
  55  |     await page.getByRole('button', { name: 'Publicar escala' }).click();
  56  |     await expect(page.getByText(/Escala ES-.* publicada/).first()).toBeVisible();
  57  |   });
  58  | 
  59  |   test('7.4 — tesouraria cria, confirma, filtra e estorna lançamento', async ({ page }) => {
  60  |     await loginAs(page, 'tesouraria-setorial');
  61  |     await page.goto('/gestao/tesouraria/lancamentos');
  62  |     await expect(page.locator('tbody tr')).toHaveCount(9);
  63  | 
  64  |     await page.getByRole('button', { name: 'Novo lançamento' }).click();
  65  |     await page.locator('#tx-description').fill('Oferta E2E');
  66  |     await page.locator('#tx-value').fill('250');
  67  |     await page.getByRole('button', { name: 'Criar lançamento' }).click();
  68  |     await expect(page.locator('tbody tr')).toHaveCount(10);
  69  | 
  70  |     const created = page.locator('tbody tr', { hasText: 'Oferta E2E' });
  71  |     await created.getByRole('button', { name: 'Confirmar' }).click();
  72  |     await expect(page.getByText(/Lançamento L-.* conciliado/).first()).toBeVisible();
  73  |     await expect(created.getByText('conciliado')).toBeVisible();
  74  | 
  75  |     await created.getByRole('button', { name: 'Estornar' }).click();
  76  |     await page.locator('#estorno-motivo').fill('Lançamento registrado em duplicidade no culto.');
  77  |     await page.getByRole('button', { name: 'Confirmar estorno' }).click();
  78  |     await expect(created.getByText('estornado', { exact: true })).toBeVisible();
  79  | 
  80  |     const filters = page.locator('.filters', { hasText: 'Período' });
  81  |     await filters.locator('select').first().selectOption('2026-11');
  82  |     await expect(page.locator('tbody tr')).toHaveCount(6);
  83  |   });
  84  | 
  85  |   test('7.5 — administração concede com prévia de menu e registra trilha', async ({ page }) => {
  86  |     await page.goto('/gestao/estrutura/acessos');
  87  |     await page.getByRole('button', { name: 'Conceder papel' }).click();
  88  | 
  89  |     await page.locator('#grant-person').selectOption('P-0001');
  90  |     await page.locator('#grant-role').selectOption('TESOUREIRO');
  91  | 
  92  |     const preview = page.locator('.preview');
  93  |     await expect(preview.getByText('Tesouraria', { exact: true })).toBeVisible();
  94  |     await expect(preview.getByText(/Cargo eclesiástico declarado:/)).toBeVisible();
  95  | 
  96  |     await page.getByRole('button', { name: 'Confirmar concessão' }).click();
  97  |     await expect(page.getByText('Confirmo minha identidade')).toBeVisible();
  98  |     await page.getByText('Confirmo minha identidade').click();
  99  |     await page.getByRole('button', { name: 'Confirmar e executar' }).click();
  100 |     await expect(page.getByText(/Acesso AC-.* concedido/).first()).toBeVisible();
  101 |     await expect(page.locator('.audit-event', { hasText: 'Concessão de acesso' })).toBeVisible();
  102 | 
  103 |     const grantRow = page.locator('tbody tr', { hasText: 'Maria Fernanda Ribeiro' }).first();
  104 |     await grantRow.getByRole('button', { name: 'Revogar' }).click();
  105 |     await page.getByText('Confirmo minha identidade').click();
  106 |     await page.getByRole('button', { name: 'Confirmar e executar' }).click();
  107 |     await expect(page.locator('.audit-event', { hasText: 'Revogação de acesso' })).toBeVisible();
  108 |   });
  109 | });
  110 | 
```