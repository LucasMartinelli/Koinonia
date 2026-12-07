# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: hierarquia.spec.ts >> fluxos hierárquicos — administração, setor e igreja >> calendário mensal mostra eventos, detalhe com escalas e criação navega ao mês
- Location: e2e/hierarquia.spec.ts:73:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Cadastrar evento' })
    - locator resolved to <button pc164="" pc165="" pc166="" data-p="" pripple="" type="button" data-pc-name="button" data-pc-section="root" data-p-severity="primary" data-pc-id="pc164 pc165 pc166" class="p-button p-button-primary p-component p-ripple">…</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is not stable
  - retrying click action
    - waiting for element to be visible, enabled and stable
  - element was detached from the DOM, retrying

```

# Page snapshot

```yaml
- generic [ref=f2e2]:
  - generic [ref=f2e3]:
    - link "Pular para o conteúdo" [ref=f2e4] [cursor=pointer]:
      - /url: "#conteudo-principal"
    - generic [ref=f2e5]:
      - complementary "Navegação principal" [ref=f2e6]:
        - link [ref=f2e8] [cursor=pointer]:
          - /url: /gestao/inicio
          - img "Assembleia de Deus em São Paulo — Ministério do Belém" [ref=f2e9]
        - navigation [ref=f2e10]:
          - generic [ref=f2e11]:
            - heading "Principal" [level=2] [ref=f2e12]
            - link "Início" [ref=f2e13] [cursor=pointer]:
              - /url: /gestao/inicio
          - generic [ref=f2e18]:
            - heading "Secretaria" [level=2] [ref=f2e19]
            - link "Pessoas" [ref=f2e20] [cursor=pointer]:
              - /url: /gestao/pessoas
            - link "Solicitações" [ref=f2e27] [cursor=pointer]:
              - /url: /gestao/solicitacoes
            - link "Documentos" [ref=f2e32] [cursor=pointer]:
              - /url: /gestao/documentos
            - link "Batismo" [ref=f2e37] [cursor=pointer]:
              - /url: /gestao/batismo
          - generic [ref=f2e42]:
            - heading "Operação" [level=2] [ref=f2e43]
            - link "Agenda" [ref=f2e44] [cursor=pointer]:
              - /url: /gestao/agenda
            - link "Grupos" [ref=f2e48] [cursor=pointer]:
              - /url: /gestao/grupos
            - link "EBD" [ref=f2e55] [cursor=pointer]:
              - /url: /gestao/ebd
            - link "Avisos" [ref=f2e59] [cursor=pointer]:
              - /url: /gestao/avisos
          - generic [ref=f2e64]:
            - heading "Administração" [level=2] [ref=f2e65]
            - link "Acessos" [ref=f2e66] [cursor=pointer]:
              - /url: /gestao/estrutura/acessos
            - link "Relatórios" [ref=f2e71] [cursor=pointer]:
              - /url: /gestao/relatorios
        - generic [ref=f2e75]:
          - generic [ref=f2e76]: Perfil
          - strong [ref=f2e77]: Secretaria · Igreja
      - generic [ref=f2e78]:
        - banner [ref=f2e79]:
          - button "Igreja de Vila Constância Setor 8" [ref=f2e82] [cursor=pointer]:
            - generic [ref=f2e83]:
              - generic [ref=f2e84]: Igreja de Vila Constância
              - generic [ref=f2e85]: Setor 8
          - button "Buscar página, pessoa ou ação" [ref=f2e88] [cursor=pointer]:
            - generic [ref=f2e92]: Buscar página, pessoa ou ação…
            - generic [ref=f2e93]: ⌘K
          - button "Abrir menu da conta de Lucas Martinelli" [ref=f2e95] [cursor=pointer]:
            - generic [ref=f2e96]:
              - strong [ref=f2e97]: Lucas Martinelli
              - generic [ref=f2e98]: Secretaria
            - generic [aria-hidden] [ref=f2e99]: LM
        - main [ref=f2e102]:
          - generic [ref=f2e103]:
            - generic "Agenda" [ref=f2e104]:
              - generic [ref=f2e105]:
                - generic [ref=f2e106]:
                  - heading "Agenda" [level=1] [ref=f2e107]
                  - paragraph [ref=f2e108]: Calendário da igreja com eventos por unidade, público e escalas vinculadas.
                - generic [ref=f2e109]:
                  - button "Grade de programação" [ref=f2e112] [cursor=pointer]
                  - button "Campanhas e propósitos" [ref=f2e116] [cursor=pointer]
                  - button " Novo evento" [ref=f2e120] [cursor=pointer]:
                    - generic [ref=f2e121]: 
                    - generic [ref=f2e122]: Novo evento
            - generic [ref=f2e123]:
              - generic [ref=f2e124]:
                - generic [ref=f2e125]:
                  - button "Mês anterior" [ref=f2e128] [cursor=pointer]:
                    - generic [ref=f2e129]: ←
                  - heading "Dezembro de 2026" [level=2] [ref=f2e130]
                  - button "Próximo mês" [ref=f2e133] [cursor=pointer]:
                    - generic [ref=f2e134]: →
                - generic [ref=f2e135]: 24 eventos neste mês
              - generic [ref=f2e136]:
                - generic [ref=f2e137]: Dom
                - generic [ref=f2e138]: Seg
                - generic [ref=f2e139]: Ter
                - generic [ref=f2e140]: Qua
                - generic [ref=f2e141]: Qui
                - generic [ref=f2e142]: Sex
                - generic [ref=f2e143]: Sáb
              - generic [ref=f2e144]:
                - generic [ref=f2e145]: "29"
                - generic [ref=f2e147]: "30"
                - generic [ref=f2e149]: "1"
                - generic [ref=f2e151]: "2"
                - generic [ref=f2e153]: "3"
                - generic [ref=f2e155]: "4"
                - generic [ref=f2e157]: "5"
                - generic [ref=f2e159]:
                  - generic [ref=f2e160]: "6"
                  - button "09:00 Escola bíblica dominical" [ref=f2e161] [cursor=pointer]
                  - button "18:00 Culto de celebração" [ref=f2e162] [cursor=pointer]
                  - button "09:00 Santa Ceia" [ref=f2e163] [cursor=pointer]
                - generic [ref=f2e164]: "7"
                - generic [ref=f2e166]:
                  - generic [ref=f2e167]: "8"
                  - button "19:30 Reunião de líderes do setor" [ref=f2e168] [cursor=pointer]
                  - button "19:30 Propósito — 5 dias de gratidão" [ref=f2e169] [cursor=pointer]
                - generic [ref=f2e170]:
                  - generic [ref=f2e171]: "9"
                  - button "19:30 Culto de doutrina" [ref=f2e172] [cursor=pointer]
                  - button "19:30 Propósito — 5 dias de gratidão" [ref=f2e173] [cursor=pointer]
                - generic [ref=f2e174]:
                  - generic [ref=f2e175]: "10"
                  - button "20:00 Ensaio do grupo de jovens" [ref=f2e176] [cursor=pointer]
                  - button "19:30 Propósito — 5 dias de gratidão" [ref=f2e177] [cursor=pointer]
                - generic [ref=f2e178]:
                  - generic [ref=f2e179]: "11"
                  - button "19:30 Propósito — 5 dias de gratidão" [ref=f2e180] [cursor=pointer]
                  - button "19:30 Campanha — Fé e perseverança" [ref=f2e181] [cursor=pointer]
                - generic [ref=f2e182]:
                  - generic [ref=f2e183]: "12"
                  - button "19:30 Propósito — 5 dias de gratidão" [ref=f2e184] [cursor=pointer]
                - generic [ref=f2e185]:
                  - generic [ref=f2e186]: "13"
                  - button "18:00 Culto evangelístico" [ref=f2e187] [cursor=pointer]
                  - button "09:00 Escola bíblica dominical" [ref=f2e188] [cursor=pointer]
                - generic [ref=f2e189]: "14"
                - generic [ref=f2e191]: "15"
                - generic [ref=f2e193]:
                  - generic [ref=f2e194]: "16"
                  - button "19:30 Culto de doutrina" [ref=f2e195] [cursor=pointer]
                - generic [ref=f2e196]:
                  - generic [ref=f2e197]: "17"
                  - button "19:30 Ensaio do grupo de senhoras" [ref=f2e198] [cursor=pointer]
                - generic [ref=f2e199]:
                  - generic [ref=f2e200]: "18"
                  - button "19:30 Campanha — Fé e perseverança" [ref=f2e201] [cursor=pointer]
                - generic [ref=f2e202]: "19"
                - generic [ref=f2e204]:
                  - generic [ref=f2e205]: "20"
                  - button "18:00 Culto de celebração" [ref=f2e206] [cursor=pointer]
                  - button "09:00 Escola bíblica dominical" [ref=f2e207] [cursor=pointer]
                - generic [ref=f2e208]: "21"
                - generic [ref=f2e210]: "22"
                - generic [ref=f2e212]:
                  - generic [ref=f2e213]: "23"
                  - button "19:30 Culto de doutrina" [ref=f2e214] [cursor=pointer]
                - generic [ref=f2e215]: "24"
                - generic [ref=f2e217]:
                  - generic [ref=f2e218]: "25"
                  - button "19:30 Campanha — Fé e perseverança" [ref=f2e219] [cursor=pointer]
                - generic [ref=f2e220]: "26"
                - generic [ref=f2e222]:
                  - generic [ref=f2e223]: "27"
                  - button "18:00 Culto de celebração" [ref=f2e224] [cursor=pointer]
                  - button "09:00 Escola bíblica dominical" [ref=f2e225] [cursor=pointer]
                - generic [ref=f2e226]: "28"
                - generic [ref=f2e228]: "29"
                - generic [ref=f2e230]:
                  - generic [ref=f2e231]: "30"
                  - button "19:30 Culto de doutrina" [ref=f2e232] [cursor=pointer]
                - generic [ref=f2e233]: "31"
                - generic [ref=f2e235]:
                  - generic [ref=f2e236]: "1"
                  - button "19:30 Campanha — Fé e perseverança" [ref=f2e237] [cursor=pointer]
                - generic [ref=f2e238]: "2"
                - generic [ref=f2e240]:
                  - generic [ref=f2e241]: "3"
                  - button "09:00 Escola bíblica dominical" [ref=f2e242] [cursor=pointer]
                  - button "18:00 Culto de celebração" [ref=f2e243] [cursor=pointer]
                  - button "09:00 Santa Ceia" [ref=f2e244] [cursor=pointer]
                - generic [ref=f2e245]: "4"
                - generic [ref=f2e247]: "5"
                - generic [ref=f2e249]:
                  - generic [ref=f2e250]: "6"
                  - button "19:30 Culto de doutrina" [ref=f2e251] [cursor=pointer]
                - generic [ref=f2e252]: "7"
                - generic [ref=f2e254]:
                  - generic [ref=f2e255]: "8"
                  - button "19:30 Campanha — Fé e perseverança" [ref=f2e256] [cursor=pointer]
                - generic [ref=f2e257]: "9"
  - generic:
    - generic "Notificações"
  - button "Abrir contexto de demonstração" [ref=f2e259] [cursor=pointer]:
    - generic [ref=f2e261]: Contexto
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
  68  |     await page.getByRole('button', { name: 'Confirmar importação' }).click();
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
> 88  |     await page.locator('#ev-date').fill('2027-01-15');
      |                                                                  ^ Error: locator.click: Test timeout of 30000ms exceeded.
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