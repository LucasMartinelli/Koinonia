# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: stepup-relatorios.spec.ts >> step-up e relatórios computados >> concessão de acesso passa pelo step-up e cancelamento não concede
- Location: e2e/stepup-relatorios.spec.ts:27:3

# Error details

```
Error: locator.selectOption: Error: Element is not a <select> element
Call log:
  - waiting for locator('#grant-person')
    - locator resolved to <span pc79="" pc80="" tabindex="0" role="combobox" id="grant-person" data-p="placeholder" aria-disabled="false" aria-expanded="false" data-pc-id="pc79 pc80" aria-haspopup="listbox" data-pc-section="label" aria-label="Selecione a pessoa…" class="p-placeholder p-select-label">…</span>
  - attempting select option action
    - waiting for element to be visible and enabled

```

# Page snapshot

```yaml
- generic [ref=e1]:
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
              - generic "Acessos" [ref=e131]:
                - generic [ref=e132]:
                  - generic [ref=e133]:
                    - heading "Acessos" [level=1] [ref=e134]
                    - paragraph [ref=e135]: Contas de acesso, códigos de ativação e concessões de papel — explícitas, temporais e auditáveis.
                  - generic [ref=e136]:
                    - link "Pré-habilitar acesso" [ref=e137] [cursor=pointer]:
                      - /url: /gestao/pessoas/pre-habilitar
                    - button " Conceder papel" [active] [ref=e140] [cursor=pointer]:
                      - generic [ref=e141]: 
                      - generic [ref=e142]: Conceder papel
              - generic [ref=e143]:
                - generic [ref=e144]:
                  - heading "Contas de acesso" [level=2] [ref=e145]
                  - generic [ref=e146]: 10 no escopo
                - table [ref=e147]:
                  - rowgroup [ref=e148]:
                    - row [ref=e149]:
                      - columnheader "Pessoa" [ref=e150]
                      - columnheader "CPF" [ref=e151]
                      - columnheader "Unidade" [ref=e152]
                      - columnheader "Situação" [ref=e153]
                      - columnheader "Código de ativação" [ref=e154]
                      - columnheader "Ações" [ref=e155]
                  - rowgroup [ref=e156]:
                    - row [ref=e157]:
                      - cell [ref=e158]:
                        - strong [ref=e159]: Cícero Botelho Reis
                      - cell "•••.•••.•••-09" [ref=e160]
                      - cell "Sede do Ministério" [ref=e161]
                      - cell "ativa" [ref=e162]
                      - cell "consumido na ativação" [ref=e166]
                      - cell [ref=e167]
                    - row [ref=e168]:
                      - cell [ref=e169]:
                        - strong [ref=e170]: Ana Beatriz Souza
                      - cell "•••.•••.•••-92" [ref=e171]
                      - cell "Sede do Ministério" [ref=e172]
                      - cell "ativa" [ref=e173]
                      - cell "consumido na ativação" [ref=e177]
                      - cell [ref=e178]
                    - row [ref=e179]:
                      - cell [ref=e180]:
                        - strong [ref=e181]: Débora Lins Freire
                      - cell "•••.•••.•••-75" [ref=e182]
                      - cell "Sede Setorial Cidade Ademar" [ref=e183]
                      - cell "ativa" [ref=e184]
                      - cell "consumido na ativação" [ref=e188]
                      - cell [ref=e189]
                    - row [ref=e190]:
                      - cell [ref=e191]:
                        - strong [ref=e192]: Sônia Regina Batista
                      - cell "•••.•••.•••-49" [ref=e193]
                      - cell "Igreja de Vila Constância" [ref=e194]
                      - cell "ativa" [ref=e195]
                      - cell "consumido na ativação" [ref=e199]
                      - cell [ref=e200]
                    - row [ref=e201]:
                      - cell [ref=e202]:
                        - strong [ref=e203]: Daniel Moraes
                      - cell "•••.•••.•••-03" [ref=e204]
                      - cell "Igreja de Vila Constância" [ref=e205]
                      - cell "ativa" [ref=e206]
                      - cell "consumido na ativação" [ref=e210]
                      - cell [ref=e211]
                    - row [ref=e212]:
                      - cell [ref=e213]:
                        - strong [ref=e214]: João Pedro Santos
                      - cell "•••.•••.•••-69" [ref=e215]
                      - cell "Igreja de Vila Constância" [ref=e216]
                      - cell "ativa verificação adicional pendente" [ref=e217]:
                        - generic [ref=e218]: ativa
                        - text: verificação adicional pendente
                      - cell "consumido na ativação" [ref=e221]
                      - cell [ref=e222]
                    - row [ref=e223]:
                      - cell [ref=e224]:
                        - strong [ref=e225]: Tiago Henrique Ferreira
                      - cell "•••.•••.•••-05" [ref=e226]
                      - cell "Igreja Betel" [ref=e227]
                      - cell "pendente de ativação" [ref=e228]
                      - cell [ref=e232]:
                        - generic [ref=e233]:
                          - text: vigente até
                          - strong [ref=e234]: 2026-12-05
                        - text: 5 tentativas restantes
                      - cell [ref=e235]:
                        - button "Reemitir código" [ref=e238] [cursor=pointer]
                    - row [ref=e240]:
                      - cell [ref=e241]:
                        - strong [ref=e242]: Solange Aparecida Diniz
                      - cell "•••.•••.•••-42" [ref=e243]
                      - cell "Igreja Betel" [ref=e244]
                      - cell "pendente de ativação" [ref=e245]
                      - cell [ref=e249]:
                        - generic [ref=e250]:
                          - text: vigente até
                          - strong [ref=e251]: 2026-12-05
                        - text: 5 tentativas restantes
                      - cell [ref=e252]:
                        - button "Reemitir código" [ref=e255] [cursor=pointer]
                    - row [ref=e257]:
                      - cell [ref=e258]:
                        - strong [ref=e259]: Marcos Vinícius Teles
                      - cell "•••.•••.•••-70" [ref=e260]
                      - cell "Igreja de Vila Constância" [ref=e261]
                      - cell "pendente de ativação" [ref=e262]
                      - cell [ref=e266]:
                        - generic [ref=e267]:
                          - text: vigente até
                          - strong [ref=e268]: 2026-12-04
                        - text: 5 tentativas restantes
                      - cell [ref=e269]:
                        - button "Reemitir código" [ref=e272] [cursor=pointer]
                    - row [ref=e274]:
                      - cell [ref=e275]:
                        - strong [ref=e276]: Luiza Fernandes Costa
                      - cell "•••.•••.•••-90" [ref=e277]
                      - cell "Igreja Monte Horebe" [ref=e278]
                      - cell "pendente de ativação" [ref=e279]
                      - cell "expirado" [ref=e283]
                      - cell [ref=e287]:
                        - button "Reemitir código" [ref=e290] [cursor=pointer]
              - generic [ref=e292]:
                - generic [ref=e293]:
                  - heading "Concessões de papel" [level=2] [ref=e295]
                  - table [ref=e296]:
                    - rowgroup [ref=e297]:
                      - row [ref=e298]:
                        - columnheader "ID" [ref=e299]
                        - columnheader "Pessoa" [ref=e300]
                        - columnheader "Papel" [ref=e301]
                        - columnheader "Unidade e abrangência" [ref=e302]
                        - columnheader "Vigência" [ref=e303]
                        - columnheader "Ações" [ref=e304]
                    - rowgroup [ref=e305]:
                      - row [ref=e306]:
                        - cell "AC-01" [ref=e307]
                        - cell [ref=e308]:
                          - strong [ref=e309]: Ana Beatriz Souza
                          - text: "cargo: Secretária"
                        - cell "Secretaria 26 áreas liberadas" [ref=e310]: Secretaria26 áreas liberadas
                        - cell "Administração principal unidade e subordinadas" [ref=e311]:
                          - text: Administração principal
                          - generic [ref=e312]: unidade e subordinadas
                        - cell "2026-01-01 — 2026-12-31" [ref=e313]
                        - cell [ref=e314]:
                          - button "Revogar" [ref=e317] [cursor=pointer]
                      - row [ref=e319]:
                        - cell "AC-02" [ref=e320]
                        - cell [ref=e321]:
                          - strong [ref=e322]: João Pedro Santos
                          - text: "cargo: Auxiliar"
                        - cell "Tesouraria 5 áreas liberadas" [ref=e323]: Tesouraria5 áreas liberadas
                        - cell "Igreja de Vila Constância somente a unidade" [ref=e324]:
                          - text: Igreja de Vila Constância
                          - generic [ref=e325]: somente a unidade
                        - cell "2026-06-01 — 2027-05-31" [ref=e326]
                        - cell [ref=e327]:
                          - button "Revogar" [ref=e330] [cursor=pointer]
                      - row [ref=e332]:
                        - cell "AC-03" [ref=e333]
                        - cell [ref=e334]:
                          - strong [ref=e335]: Pedro Henrique Lima
                          - text: "cargo: Professor"
                        - cell "Líder 6 áreas liberadas" [ref=e336]: Líder6 áreas liberadas
                        - cell "Sede Setorial Cidade Ademar somente a unidade · Departamento de Ensino" [ref=e337]:
                          - text: Sede Setorial Cidade Ademar
                          - generic [ref=e338]: somente a unidade · Departamento de Ensino
                        - cell "2026-01-01 — 2026-12-31" [ref=e339]
                        - cell [ref=e340]:
                          - button "Revogar" [ref=e343] [cursor=pointer]
                      - row [ref=e345]:
                        - cell "AC-04" [ref=e346]
                        - cell [ref=e347]:
                          - strong [ref=e348]: Rute Almeida Nogueira
                          - text: "cargo: Membro"
                        - cell "Líder 6 áreas liberadas" [ref=e349]: Líder6 áreas liberadas
                        - cell "Igreja Monte Horebe somente a unidade · Grupo de crianças" [ref=e350]:
                          - text: Igreja Monte Horebe
                          - generic [ref=e351]: somente a unidade · Grupo de crianças
                        - cell "2026-03-01 — 2027-02-28" [ref=e352]
                        - cell [ref=e353]:
                          - button "Revogar" [ref=e356] [cursor=pointer]
                      - row [ref=e358]:
                        - cell "AC-05" [ref=e359]
                        - cell [ref=e360]:
                          - strong [ref=e361]: Tiago Henrique Ferreira
                          - text: "cargo: Auxiliar"
                        - cell "Líder 6 áreas liberadas" [ref=e362]: Líder6 áreas liberadas
                        - cell "Igreja Betel somente a unidade · Círculo de oração" [ref=e363]:
                          - text: Igreja Betel
                          - generic [ref=e364]: somente a unidade · Círculo de oração
                        - cell "2026-11-20 — 2027-11-19" [ref=e365]
                        - cell [ref=e366]:
                          - button "Revogar" [ref=e369] [cursor=pointer]
                      - row [ref=e371]:
                        - cell "AC-06" [ref=e372]
                        - cell [ref=e373]:
                          - strong [ref=e374]: Solange Aparecida Diniz
                          - text: "cargo: Auxiliar"
                        - cell "Secretaria 16 áreas liberadas" [ref=e375]: Secretaria16 áreas liberadas
                        - cell "Igreja Betel somente a unidade" [ref=e376]:
                          - text: Igreja Betel
                          - generic [ref=e377]: somente a unidade
                        - cell "2026-11-25 — 2027-11-24" [ref=e378]
                        - cell [ref=e379]:
                          - button "Revogar" [ref=e382] [cursor=pointer]
                      - row [ref=e384]:
                        - cell "AC-07" [ref=e385]
                        - cell [ref=e386]:
                          - strong [ref=e387]: Rafael Costa Almeida
                          - text: "cargo: Auxiliar"
                        - cell "Líder 6 áreas liberadas" [ref=e388]: Líder6 áreas liberadas
                        - cell "Igreja de Vila Constância somente a unidade · Grupo de jovens" [ref=e389]:
                          - text: Igreja de Vila Constância
                          - generic [ref=e390]: somente a unidade · Grupo de jovens
                        - cell "2026-03-01 — 2027-02-28" [ref=e391]
                        - cell [ref=e392]:
                          - button "Revogar" [ref=e395] [cursor=pointer]
                - generic [ref=e397]:
                  - generic [ref=e398]:
                    - heading "Trilha de auditoria" [level=2] [ref=e399]
                    - generic [ref=e400]: 0 eventos
                  - paragraph [ref=e402]: Nenhum evento registrado. Emissões de código, concessões, revogações e ativações registram um evento aqui — nunca com CPF completo nem códigos.
              - generic [ref=e403]:
                - heading "Papel, unidade e abrangência" [level=2] [ref=e405]
                - paragraph [ref=e407]:
                  - text: "Uma concessão combina três dimensões:"
                  - strong [ref=e408]: papel
                  - text: (o que a conta pode fazer),
                  - strong [ref=e409]: unidade
                  - text: (onde) e
                  - strong [ref=e410]: abrangência
                  - text: (somente a unidade ou também as subordinadas). “Secretaria local” e “secretaria setorial” não são papéis diferentes — é a mesma capacidade
                  - strong [ref=e411]: Secretaria
                  - text: com unidade e abrangência distintas. Cargo eclesiástico não muda com concessões, e nenhuma concessão migra sozinha quando o vínculo muda.
    - generic:
      - generic "Notificações"
    - button "Abrir contexto de demonstração" [ref=e412] [cursor=pointer]:
      - generic [ref=e414]: Contexto
  - dialog "Conceder papel" [ref=e416]:
    - generic [ref=e419]:
      - generic [ref=e420]: Conceder papel
      - button [ref=e422] [cursor=pointer]
    - generic [ref=e426]:
      - generic [ref=e427]:
        - generic [ref=e428]: Pessoa
        - generic [ref=e429] [cursor=pointer]:
          - combobox "Selecione a pessoa…" [ref=e430]
          - button "dropdown trigger" [ref=e431]
      - generic [ref=e434]:
        - generic [ref=e435]: Papel de software
        - generic [ref=e436] [cursor=pointer]:
          - combobox "Líder" [ref=e437]
          - button "dropdown trigger" [ref=e438]
        - generic [ref=e441]: Somente papéis que seu perfil pode delegar.
      - generic [ref=e442]:
        - generic [ref=e443]: Unidade
        - generic [ref=e444] [cursor=pointer]:
          - combobox "Administração principal" [ref=e445]
          - button "dropdown trigger" [ref=e446]
      - generic [ref=e449]:
        - generic [ref=e450]: Abrangência
        - generic [ref=e451] [cursor=pointer]:
          - combobox "Somente a unidade" [ref=e452]
          - button "dropdown trigger" [ref=e453]
      - generic [ref=e456]:
        - generic [ref=e457]: Departamento
        - generic [ref=e458] [cursor=pointer]:
          - combobox "Sem departamento específico" [ref=e459]
          - button "dropdown trigger" [ref=e460]
        - generic [ref=e463]: Obrigatório quando a liderança for de departamento ou grupo.
      - generic [ref=e464]:
        - generic [ref=e465]: Início da vigência
        - textbox "Início da vigência" [ref=e466]: 2026-12-03
      - generic [ref=e467]:
        - generic [ref=e468]: Fim da vigência
        - textbox "Fim da vigência" [ref=e469]: 2027-12-31
      - complementary [ref=e470]:
        - heading "O que será liberado" [level=3] [ref=e471]
        - paragraph [ref=e472]:
          - text: "Cargo eclesiástico declarado:"
          - strong [ref=e473]: sem cargo cadastrado
          - text: — não muda com esta concessão. O papel só passa a valer quando a conta da pessoa estiver ativada e a verificação adicional concluída, quando exigida.
        - generic [ref=e474]:
          - generic [ref=e475]: Início
          - generic [ref=e476]: Agenda
          - generic [ref=e477]: Grupos
          - generic [ref=e478]: Escalas
          - generic [ref=e479]: Avisos
          - generic [ref=e480]: Acolhimento
      - paragraph [ref=e481]: A concessão exige verificação adicional e é registrada na trilha de auditoria.
      - button "Confirmar concessão" [disabled] [ref=e485]
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test';
  2  | import { loginAs } from './helpers';
  3  | 
  4  | test.describe('step-up e relatórios computados', () => {
  5  |   test('homologar prestação exige recebimento e verificação adicional antes de aplicar', async ({ page }) => {
  6  |     await loginAs(page, 'tesouraria:sede-ministerio');
  7  |     await page.goto('/gestao/tesouraria/prestacao-contas');
  8  |     const sedeSetorial = page.locator('tbody tr').filter({ has: page.locator('td:first-child', { hasText: 'Sede Setorial Cidade Ademar' }) });
  9  |     await expect(sedeSetorial.getByText('enviada')).toBeVisible();
  10 | 
  11 |     // homologar exige recebimento prévio — recebimento e homologação são atos distintos
  12 |     await expect(sedeSetorial.getByRole('button', { name: 'Homologar' })).toBeDisabled();
  13 |     await sedeSetorial.getByRole('button', { name: 'Receber' }).click();
  14 |     await expect(sedeSetorial.getByText('em-conferencia')).toBeVisible();
  15 | 
  16 |     await sedeSetorial.getByRole('button', { name: 'Homologar' }).click();
  17 |     await expect(page.getByText('Confirmo minha identidade')).toBeVisible();
  18 |     await expect(page.getByText(/Homologar a prestação de contas de Sede Setorial Cidade Ademar/)).toBeVisible();
  19 | 
  20 |     // sem declarar, o botão de confirmação fica desabilitado e nada é aplicado
  21 |     await expect(page.getByRole('button', { name: 'Confirmar e executar' })).toBeDisabled();
  22 |     await page.getByText('Confirmo minha identidade').click();
  23 |     await page.getByRole('button', { name: 'Confirmar e executar' }).click();
  24 |     await expect(sedeSetorial.getByText('homologada')).toBeVisible();
  25 |   });
  26 | 
  27 |   test('concessão de acesso passa pelo step-up e cancelamento não concede', async ({ page }) => {
  28 |     await page.goto('/gestao/estrutura/acessos');
  29 |     await expect(page.locator('tbody tr').first()).toBeVisible();
  30 |     const antes = await page.locator('tbody tr').count();
  31 |     await page.getByRole('button', { name: /Conceder|Novo acesso/ }).first().click();
> 32 |     await page.locator('#grant-person').selectOption({ index: 1 });
     |                                         ^ Error: locator.selectOption: Error: Element is not a <select> element
  33 |     await page.getByRole('button', { name: 'Confirmar concessão' }).click();
  34 |     await expect(page.getByText('Confirmo minha identidade')).toBeVisible();
  35 |     await page.getByRole('button', { name: 'Cancelar' }).click();
  36 |     await expect(page.locator('tbody tr')).toHaveCount(antes);
  37 |   });
  38 | 
  39 |   test('relatórios agregam fixtures reais do recorte e reagem ao contexto', async ({ page }) => {
  40 |     await page.goto('/gestao/relatorios');
  41 |     await expect(page.getByRole('heading', { name: 'Pessoas por unidade' })).toBeVisible();
  42 |     await expect(page.getByRole('heading', { name: 'Solicitações por status' })).toBeVisible();
  43 |     await expect(page.getByRole('heading', { name: 'Tesouraria por categoria' })).toBeVisible();
  44 |     await expect(page.getByText('Igreja de Vila Constância').first()).toBeVisible();
  45 |     await expect(page.getByText(/pendente/).first()).toBeVisible();
  46 |   });
  47 | });
  48 | 
```