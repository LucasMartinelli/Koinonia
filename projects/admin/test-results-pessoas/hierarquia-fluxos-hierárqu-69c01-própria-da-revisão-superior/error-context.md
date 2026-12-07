# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: hierarquia.spec.ts >> fluxos hierárquicos — administração, setor e igreja >> repasse Sede Setorial→igreja cria par e prestação separa operação própria da revisão superior
- Location: e2e/hierarquia.spec.ts:94:3

# Error details

```
Error: locator.selectOption: Error: Element is not a <select> element
Call log:
  - waiting for locator('#repasse-origem')
    - locator resolved to <span pc126="" pc127="" data-p="" tabindex="0" role="combobox" id="repasse-origem" aria-disabled="false" aria-expanded="false" class="p-select-label" aria-haspopup="listbox" data-pc-section="label" data-pc-id="pc126 pc127" aria-label="Sede Setorial Cidade Ademar">…</span>
  - attempting select option action
    - waiting for element to be visible and enabled

```

# Page snapshot

```yaml
- generic [ref=f1e1]:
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
              - heading "Tesouraria" [level=2] [ref=f1e19]
              - link "Painel financeiro" [ref=f1e20] [cursor=pointer]:
                - /url: /gestao/tesouraria/painel
              - link "Lançamentos" [ref=f1e25] [cursor=pointer]:
                - /url: /gestao/tesouraria/lancamentos
              - link "Prestação de contas" [ref=f1e30] [cursor=pointer]:
                - /url: /gestao/tesouraria/prestacao-contas
            - generic [ref=f1e36]:
              - heading "Administração" [level=2] [ref=f1e37]
              - link "Relatórios" [ref=f1e38] [cursor=pointer]:
                - /url: /gestao/relatorios
          - generic [ref=f1e42]:
            - generic [ref=f1e43]: Perfil
            - strong [ref=f1e44]: Tesouraria · Sede Setorial
        - generic [ref=f1e45]:
          - banner [ref=f1e46]:
            - button "Sede Setorial Cidade Ademar Setor 8" [ref=f1e49] [cursor=pointer]:
              - generic [ref=f1e50]:
                - generic [ref=f1e51]: Sede Setorial Cidade Ademar
                - generic [ref=f1e52]: Setor 8
            - button "Buscar página, pessoa ou ação" [ref=f1e55] [cursor=pointer]:
              - generic [ref=f1e59]: Buscar página, pessoa ou ação…
              - generic [ref=f1e60]: ⌘K
            - button "Abrir menu da conta de Lucas Martinelli" [ref=f1e62] [cursor=pointer]:
              - generic [ref=f1e63]:
                - strong [ref=f1e64]: Lucas Martinelli
                - generic [ref=f1e65]: Tesouraria
              - generic [aria-hidden] [ref=f1e66]: LM
          - main [ref=f1e69]:
            - generic [ref=f1e70]:
              - generic [ref=f1e72]:
                - generic [ref=f1e73]:
                  - heading "Tesouraria — lançamentos" [level=1] [ref=f1e74]
                  - paragraph [ref=f1e75]: Gestão financeira com lançamentos, conciliação e prestação de contas.
                - generic [ref=f1e76]:
                  - button "Novo repasse" [active] [ref=f1e79] [cursor=pointer]
                  - button " Novo lançamento" [ref=f1e83] [cursor=pointer]:
                    - generic [ref=f1e84]: 
                    - generic [ref=f1e85]: Novo lançamento
              - generic "Seções da tesouraria" [ref=f1e86]:
                - link "Painel" [ref=f1e87] [cursor=pointer]:
                  - /url: /gestao/tesouraria/painel
                - link "Lançamentos" [ref=f1e88] [cursor=pointer]:
                  - /url: /gestao/tesouraria/lancamentos
                - link "Prestação de contas" [ref=f1e89] [cursor=pointer]:
                  - /url: /gestao/tesouraria/prestacao-contas
              - generic "Filtros de lançamentos" [ref=f1e90]:
                - generic [ref=f1e91]:
                  - text: Período
                  - generic [ref=f1e92] [cursor=pointer]:
                    - combobox "Filtrar por período" [ref=f1e93]: Todos
                    - button "dropdown trigger" [ref=f1e94]
                - generic [ref=f1e97]:
                  - text: Categoria
                  - generic [ref=f1e98] [cursor=pointer]:
                    - combobox "Filtrar por categoria" [ref=f1e99]: Todas
                    - button "dropdown trigger" [ref=f1e100]
                - generic [ref=f1e103]: 9 de 9 lançamentos
              - table [ref=f1e105]:
                - rowgroup [ref=f1e106]:
                  - row [ref=f1e107]:
                    - columnheader "ID" [ref=f1e108]
                    - columnheader "Data" [ref=f1e109]
                    - columnheader "Descrição" [ref=f1e110]
                    - columnheader "Categoria" [ref=f1e111]
                    - columnheader "Unidade" [ref=f1e112]
                    - columnheader "Status" [ref=f1e113]
                    - columnheader "Valor" [ref=f1e114]
                    - columnheader "Ações" [ref=f1e115]
                - rowgroup [ref=f1e116]:
                  - row [ref=f1e117]:
                    - cell "L-501" [ref=f1e118]
                    - cell "30/11/2026" [ref=f1e119]
                    - 'cell "Contribuição — culto de domingo Caixa físico · comprovante: resumo-culto-30-11.pdf" [ref=f1e120]':
                      - strong [ref=f1e121]: Contribuição — culto de domingo
                      - generic [ref=f1e122]: "Caixa físico · comprovante: resumo-culto-30-11.pdf"
                    - cell "Dízimos e ofertas" [ref=f1e123]
                    - cell "Igreja de Vila Constância" [ref=f1e124]
                    - cell "conciliado" [ref=f1e125]
                    - cell "+R$ 1.250,00" [ref=f1e129]
                    - cell [ref=f1e130]:
                      - button "Editar" [disabled] [ref=f1e133]
                      - button "Confirmar" [disabled] [ref=f1e137]
                      - button "Estornar" [disabled] [ref=f1e141]
                  - row [ref=f1e143]:
                    - cell "L-503" [ref=f1e144]
                    - cell "29/11/2026" [ref=f1e145]
                    - 'cell "Conta de energia Conta bancária · comprovante: energia-novembro.pdf" [ref=f1e146]':
                      - strong [ref=f1e147]: Conta de energia
                      - generic [ref=f1e148]: "Conta bancária · comprovante: energia-novembro.pdf"
                    - cell "Utilidades" [ref=f1e149]
                    - cell "Igreja Monte Horebe" [ref=f1e150]
                    - cell "conciliado" [ref=f1e151]
                    - cell "−R$ 420,50" [ref=f1e155]
                    - cell [ref=f1e156]:
                      - button "Editar" [disabled] [ref=f1e159]
                      - button "Confirmar" [disabled] [ref=f1e163]
                      - button "Estornar" [disabled] [ref=f1e167]
                  - row [ref=f1e169]:
                    - cell "L-504" [ref=f1e170]
                    - cell "28/11/2026" [ref=f1e171]
                    - cell "Material da EBD Conta bancária · sem comprovante" [ref=f1e172]:
                      - strong [ref=f1e173]: Material da EBD
                      - generic [ref=f1e174]: Conta bancária · sem comprovante
                    - cell "Ensino" [ref=f1e175]
                    - cell "Igreja de Vila Constância" [ref=f1e176]
                    - cell "pendente" [ref=f1e177]
                    - cell "−R$ 318,90" [ref=f1e181]
                    - cell [ref=f1e182]:
                      - button "Editar" [disabled] [ref=f1e185]
                      - button "Confirmar" [disabled] [ref=f1e189]
                      - button "Estornar" [disabled] [ref=f1e193]
                  - row [ref=f1e195]:
                    - cell "L-505" [ref=f1e196]
                    - cell "27/11/2026" [ref=f1e197]
                    - cell "Repasse recebido da Sede Setorial Conta bancária" [ref=f1e198]:
                      - strong [ref=f1e199]: Repasse recebido da Sede Setorial
                      - generic [ref=f1e200]: Conta bancária
                    - cell "Repasse interno" [ref=f1e201]
                    - cell "Igreja de Vila Constância" [ref=f1e202]
                    - cell "conciliado" [ref=f1e203]
                    - cell "+R$ 750,00" [ref=f1e207]
                    - cell [ref=f1e208]:
                      - button "Editar" [disabled] [ref=f1e211]
                      - button "Confirmar" [disabled] [ref=f1e215]
                      - button "Estornar" [disabled] [ref=f1e219]
                  - row [ref=f1e221]:
                    - cell "L-506" [ref=f1e222]
                    - cell "27/11/2026" [ref=f1e223]
                    - 'cell "Repasse enviado à Igreja de Vila Constância Conta bancária · comprovante: pix-repasse-27-11.pdf" [ref=f1e224]':
                      - strong [ref=f1e225]: Repasse enviado à Igreja de Vila Constância
                      - generic [ref=f1e226]: "Conta bancária · comprovante: pix-repasse-27-11.pdf"
                    - cell "Repasse interno" [ref=f1e227]
                    - cell "Sede Setorial Cidade Ademar" [ref=f1e228]
                    - cell "conciliado" [ref=f1e229]
                    - cell "−R$ 750,00" [ref=f1e233]
                    - cell [ref=f1e234]:
                      - button "Editar" [disabled] [ref=f1e237]
                      - button "Confirmar" [disabled] [ref=f1e241]
                      - button "Estornar" [ref=f1e245] [cursor=pointer]
                  - row [ref=f1e247]:
                    - cell "L-508" [ref=f1e248]
                    - cell "26/11/2026" [ref=f1e249]
                    - cell "Aluguel do salão Conta bancária · sem comprovante" [ref=f1e250]:
                      - strong [ref=f1e251]: Aluguel do salão
                      - generic [ref=f1e252]: Conta bancária · sem comprovante
                    - cell "Ocupação" [ref=f1e253]
                    - cell "Igreja Betel" [ref=f1e254]
                    - cell "conciliado" [ref=f1e255]
                    - cell "−R$ 1.200,00" [ref=f1e259]
                    - cell [ref=f1e260]:
                      - button "Editar" [disabled] [ref=f1e263]
                      - button "Confirmar" [disabled] [ref=f1e267]
                      - button "Estornar" [disabled] [ref=f1e271]
                  - row [ref=f1e273]:
                    - cell "L-509" [ref=f1e274]
                    - cell "02/12/2026" [ref=f1e275]
                    - cell "Contribuição — culto de quarta-feira Caixa físico · sem comprovante" [ref=f1e276]:
                      - strong [ref=f1e277]: Contribuição — culto de quarta-feira
                      - generic [ref=f1e278]: Caixa físico · sem comprovante
                    - cell "Dízimos e ofertas" [ref=f1e279]
                    - cell "Igreja Monte Horebe" [ref=f1e280]
                    - cell "pendente" [ref=f1e281]
                    - cell "+R$ 650,00" [ref=f1e285]
                    - cell [ref=f1e286]:
                      - button "Editar" [disabled] [ref=f1e289]
                      - button "Confirmar" [disabled] [ref=f1e293]
                      - button "Estornar" [disabled] [ref=f1e297]
                  - row [ref=f1e299]:
                    - cell "L-510" [ref=f1e300]
                    - cell "01/12/2026" [ref=f1e301]
                    - 'cell "Contribuição — culto de domingo Caixa físico · comprovante: resumo-culto-01-12.pdf" [ref=f1e302]':
                      - strong [ref=f1e303]: Contribuição — culto de domingo
                      - generic [ref=f1e304]: "Caixa físico · comprovante: resumo-culto-01-12.pdf"
                    - cell "Dízimos e ofertas" [ref=f1e305]
                    - cell "Igreja de Vila Constância" [ref=f1e306]
                    - cell "conciliado" [ref=f1e307]
                    - cell "+R$ 1.180,00" [ref=f1e311]
                    - cell [ref=f1e312]:
                      - button "Editar" [disabled] [ref=f1e315]
                      - button "Confirmar" [disabled] [ref=f1e319]
                      - button "Estornar" [disabled] [ref=f1e323]
                  - row [ref=f1e325]:
                    - cell "L-511" [ref=f1e326]
                    - cell "02/12/2026" [ref=f1e327]
                    - cell "Conta de água Conta bancária · sem comprovante" [ref=f1e328]:
                      - strong [ref=f1e329]: Conta de água
                      - generic [ref=f1e330]: Conta bancária · sem comprovante
                    - cell "Utilidades" [ref=f1e331]
                    - cell "Sede Setorial Cidade Ademar" [ref=f1e332]
                    - cell "pendente" [ref=f1e333]
                    - cell "−R$ 382,00" [ref=f1e337]
                    - cell [ref=f1e338]:
                      - button "Editar" [ref=f1e341] [cursor=pointer]
                      - button "Confirmar" [ref=f1e345] [cursor=pointer]
                      - button "Estornar" [ref=f1e349] [cursor=pointer]
    - generic:
      - generic "Notificações"
    - button "Abrir contexto de demonstração" [ref=f1e351] [cursor=pointer]:
      - generic [ref=f1e353]: Contexto
  - dialog "Repasse interno entre unidades" [ref=f1e355]:
    - generic [ref=f1e357]:
      - generic [ref=f1e358]: Repasse interno entre unidades
      - button "Fechar Repasse interno entre unidades" [ref=f1e361] [cursor=pointer]
    - generic [ref=f1e365]:
      - paragraph [ref=f1e366]:
        - text: O repasse cria
        - strong [ref=f1e367]: dois lançamentos vinculados
        - text: "— saída na origem e entrada no destino — marcados como movimento interno para não virar receita nova na consolidação. Repasses seguem a hierarquia: igreja ↔ sede setorial do próprio setor, ou sede setorial ↔ sede do ministério. Cada tesouraria concilia o seu lado."
      - generic [ref=f1e368]:
        - generic [ref=f1e369]: Origem
        - generic [ref=f1e370] [cursor=pointer]:
          - combobox "Sede Setorial Cidade Ademar" [ref=f1e371]
          - button "dropdown trigger" [ref=f1e372]
      - generic [ref=f1e375]:
        - generic [ref=f1e376]: Destino
        - generic [ref=f1e377] [cursor=pointer]:
          - combobox "Selecione o destino…" [ref=f1e378]
          - button "dropdown trigger" [ref=f1e379]
      - generic [ref=f1e382]:
        - generic [ref=f1e383]: Valor
        - spinbutton "Valor" [ref=f1e384]: "500"
    - generic [ref=f1e386]:
      - button "Cancelar" [ref=f1e389] [cursor=pointer]
      - button "Criar repasse" [disabled] [ref=f1e394]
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
  8   |     await page.getByRole('button', { name: 'Maria Fernanda Ribeiro' }).click();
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
  40  |     await page.getByRole('button', { name: 'Pedro Henrique Lima' }).click();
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
> 98  |     await page.getByRole('button', { name: 'Novo repasse' }).click();
      |                                           ^ Error: locator.selectOption: Error: Element is not a <select> element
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