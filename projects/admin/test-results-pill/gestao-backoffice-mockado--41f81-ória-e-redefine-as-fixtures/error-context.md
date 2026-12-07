# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: gestao.spec.ts >> backoffice mockado >> cadastra pessoa em memória e redefine as fixtures
- Location: e2e/gestao.spec.ts:192:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Abrir menu do usuário' })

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
            - link "Escalas" [ref=f1e55] [cursor=pointer]:
              - /url: /gestao/escalas
            - link "EBD" [ref=f1e60] [cursor=pointer]:
              - /url: /gestao/ebd
            - link "Avisos" [ref=f1e64] [cursor=pointer]:
              - /url: /gestao/avisos
          - generic [ref=f1e69]:
            - heading "Tesouraria" [level=2] [ref=f1e70]
            - link "Painel financeiro" [ref=f1e71] [cursor=pointer]:
              - /url: /gestao/tesouraria/painel
            - link "Lançamentos" [ref=f1e76] [cursor=pointer]:
              - /url: /gestao/tesouraria/lancamentos
            - link "Prestação de contas" [ref=f1e81] [cursor=pointer]:
              - /url: /gestao/tesouraria/prestacao-contas
          - generic [ref=f1e87]:
            - heading "Administração" [level=2] [ref=f1e88]
            - link "Unidades" [ref=f1e89] [cursor=pointer]:
              - /url: /gestao/estrutura/unidades
            - link "Acessos" [ref=f1e95] [cursor=pointer]:
              - /url: /gestao/estrutura/acessos
            - link "Relatórios" [ref=f1e100] [cursor=pointer]:
              - /url: /gestao/relatorios
        - generic [ref=f1e104]:
          - generic [ref=f1e105]: Perfil
          - strong [ref=f1e106]: Administração geral · Sede do Ministério
      - generic [ref=f1e107]:
        - banner [ref=f1e108]:
          - button "Sede do Ministério SETOR 1" [ref=f1e111] [cursor=pointer]:
            - generic [ref=f1e112]: Sede do Ministério
            - generic [ref=f1e114]: SETOR 1
          - button "Buscar página, pessoa ou ação… ⌘K" [ref=f1e115] [cursor=pointer]:
            - generic [ref=f1e119]: Buscar página, pessoa ou ação…
            - generic [ref=f1e120]: ⌘K
          - button "Abrir menu da conta" [ref=f1e122] [cursor=pointer]:
            - generic [ref=f1e123]:
              - strong [ref=f1e124]: Administração geral
              - generic [ref=f1e125]: Sede do Ministério
            - generic [aria-hidden] [ref=f1e126]: AG
        - main [ref=f1e129]:
          - generic [ref=f1e130]:
            - generic "Pessoas" [ref=f1e131]:
              - generic [ref=f1e132]:
                - generic [ref=f1e133]:
                  - heading "Pessoas" [level=1] [ref=f1e134]
                  - paragraph [ref=f1e135]: Cadastro de membros, congregados e candidatos a batismo.
                - generic [ref=f1e136]:
                  - link "Pré-habilitar acesso" [ref=f1e137] [cursor=pointer]:
                    - /url: /gestao/pessoas/pre-habilitar
                  - button "Importar lista" [ref=f1e140] [cursor=pointer]
                  - button " Nova pessoa" [ref=f1e144] [cursor=pointer]:
                    - generic [ref=f1e145]: 
                    - generic [ref=f1e146]: Nova pessoa
            - generic [ref=f1e147]:
              - generic [ref=f1e148]:
                - heading "Aniversariantes — dezembro/2026" [level=2] [ref=f1e149]
                - button "Exportar lista do mês" [ref=f1e153] [cursor=pointer]
              - generic [ref=f1e155]:
                - generic [ref=f1e156]:
                  - heading "Esta semana (03/12 a 09/12)" [level=3] [ref=f1e157]
                  - paragraph [ref=f1e158]:
                    - generic [ref=f1e159]: 04/12
                    - generic [ref=f1e160]: SB
                    - strong [ref=f1e161]: Sônia Regina Batista
                    - generic [ref=f1e162]: Igreja de Vila Constância
                  - paragraph [ref=f1e163]:
                    - generic [ref=f1e164]: 05/12
                    - generic [ref=f1e165]: MR
                    - strong [ref=f1e166]: Maria Fernanda Ribeiro
                    - generic [ref=f1e167]: Igreja de Vila Constância
                  - paragraph [ref=f1e168]:
                    - generic [ref=f1e169]: 05/12
                    - generic [ref=f1e170]: AB
                    - strong [ref=f1e171]: Anderson Luiz Barbosa
                    - generic [ref=f1e172]: Igreja Monte Horebe
                  - paragraph [ref=f1e173]:
                    - generic [ref=f1e174]: 08/12
                    - generic [ref=f1e175]: MT
                    - strong [ref=f1e176]: Marcos Vinícius Teles
                    - generic [ref=f1e177]: Igreja de Vila Constância
                    - generic [ref=f1e178]: menor de idade
                - generic [ref=f1e181]:
                  - heading "Restante do mês" [level=3] [ref=f1e182]
                  - paragraph [ref=f1e183]:
                    - generic [ref=f1e184]: 19/12
                    - generic [ref=f1e185]: AM
                    - strong [ref=f1e186]: Andréia Cristina Melo
                    - generic [ref=f1e187]: Igreja de Vila Constância
              - paragraph [ref=f1e188]: A lista operacional nunca mostra ano de nascimento nem telefone. Divulgação mais ampla depende de preferência da pessoa e não exibe aniversário de menores — 13 cadastro(s) ainda sem data de nascimento.
            - generic [ref=f1e189]:
              - textbox "Buscar pessoa por nome, cargo ou unidade" [ref=f1e190]:
                - /placeholder: Buscar por nome, cargo ou unidade…
              - generic [ref=f1e191]: 36 de 36 registros
            - table [ref=f1e193]:
              - rowgroup [ref=f1e194]:
                - row [ref=f1e195]:
                  - columnheader "ID" [ref=f1e196]
                  - columnheader "Nome" [ref=f1e197]
                  - columnheader "Cargo" [ref=f1e198]
                  - columnheader "Unidade" [ref=f1e199]
                  - columnheader "Completude" [ref=f1e200]
                  - columnheader "Situação" [ref=f1e201]
                  - columnheader "Ações" [ref=f1e202]
              - rowgroup [ref=f1e203]:
                - row [ref=f1e204]:
                  - cell "P-0001" [ref=f1e205]
                  - cell "MR Maria Fernanda Ribeiro (11) 90000-0001" [ref=f1e206]:
                    - generic [ref=f1e207]:
                      - generic [ref=f1e208]: MR
                      - generic [ref=f1e209]:
                        - strong [ref=f1e210]: Maria Fernanda Ribeiro
                        - text: (11) 90000-0001
                  - cell "Membro membro" [ref=f1e211]: Membromembro
                  - cell "Igreja de Vila Constância" [ref=f1e212]
                  - cell "sem foto" [ref=f1e213]
                  - cell "ativo" [ref=f1e217]
                  - cell [ref=f1e221]:
                    - button "Ficha" [ref=f1e224] [cursor=pointer]
                - row [ref=f1e226]:
                  - cell "P-0002" [ref=f1e227]
                  - cell "JS João Pedro Santos (11) 90000-0002" [ref=f1e228]:
                    - generic [ref=f1e229]:
                      - generic [ref=f1e230]: JS
                      - generic [ref=f1e231]:
                        - strong [ref=f1e232]: João Pedro Santos
                        - text: (11) 90000-0002
                  - cell "Auxiliar membro" [ref=f1e233]: Auxiliarmembro
                  - cell "Igreja de Vila Constância" [ref=f1e234]
                  - cell "sem nascimento sem foto" [ref=f1e235]:
                    - generic [ref=f1e236]: sem nascimento
                    - generic [ref=f1e239]: sem foto
                  - cell "em-revisao" [ref=f1e242]
                  - cell [ref=f1e246]:
                    - button "Ficha" [ref=f1e249] [cursor=pointer]
                - row [ref=f1e251]:
                  - cell "P-0003" [ref=f1e252]
                  - cell "AS Ana Beatriz Souza (11) 90000-0003" [ref=f1e253]:
                    - generic [ref=f1e254]:
                      - generic [ref=f1e255]: AS
                      - generic [ref=f1e256]:
                        - strong [ref=f1e257]: Ana Beatriz Souza
                        - text: (11) 90000-0003
                  - cell "Secretária membro" [ref=f1e258]: Secretáriamembro
                  - cell "Sede do Ministério" [ref=f1e259]
                  - cell "sem nascimento sem foto" [ref=f1e260]:
                    - generic [ref=f1e261]: sem nascimento
                    - generic [ref=f1e264]: sem foto
                  - cell "ativo" [ref=f1e267]
                  - cell [ref=f1e271]:
                    - button "Ficha" [ref=f1e274] [cursor=pointer]
                - row [ref=f1e276]:
                  - cell "P-0004" [ref=f1e277]
                  - cell "PL Pedro Henrique Lima (11) 90000-0004" [ref=f1e278]:
                    - generic [ref=f1e279]:
                      - generic [ref=f1e280]: PL
                      - generic [ref=f1e281]:
                        - strong [ref=f1e282]: Pedro Henrique Lima
                        - text: (11) 90000-0004
                  - cell "Professor membro" [ref=f1e283]: Professormembro
                  - cell "Igreja Monte Horebe" [ref=f1e284]
                  - cell "sem nascimento sem foto" [ref=f1e285]:
                    - generic [ref=f1e286]: sem nascimento
                    - generic [ref=f1e289]: sem foto
                  - cell "ativo" [ref=f1e292]
                  - cell [ref=f1e296]:
                    - button "Ficha" [ref=f1e299] [cursor=pointer]
                - row [ref=f1e301]:
                  - cell "P-0005" [ref=f1e302]
                  - cell "LC Luiza Fernandes Costa (11) 90000-0005" [ref=f1e303]:
                    - generic [ref=f1e304]:
                      - generic [ref=f1e305]: LC
                      - generic [ref=f1e306]:
                        - strong [ref=f1e307]: Luiza Fernandes Costa
                        - text: (11) 90000-0005
                  - cell "Membro membro" [ref=f1e308]: Membromembro
                  - cell "Igreja Monte Horebe" [ref=f1e309]
                  - cell "sem nascimento sem foto" [ref=f1e310]:
                    - generic [ref=f1e311]: sem nascimento
                    - generic [ref=f1e314]: sem foto
                  - cell "afastado" [ref=f1e317]
                  - cell [ref=f1e321]:
                    - button "Ficha" [ref=f1e324] [cursor=pointer]
                - row [ref=f1e326]:
                  - cell "P-0006" [ref=f1e327]
                  - cell "CR Carlos Eduardo Rocha (11) 90000-0006" [ref=f1e328]:
                    - generic [ref=f1e329]:
                      - generic [ref=f1e330]: CR
                      - generic [ref=f1e331]:
                        - strong [ref=f1e332]: Carlos Eduardo Rocha
                        - text: (11) 90000-0006
                  - cell "Membro membro" [ref=f1e333]: Membromembro
                  - cell "Igreja Nova Aliança" [ref=f1e334]
                  - cell "sem nascimento sem foto" [ref=f1e335]:
                    - generic [ref=f1e336]: sem nascimento
                    - generic [ref=f1e339]: sem foto
                  - cell "ativo" [ref=f1e342]
                  - cell [ref=f1e346]:
                    - button "Ficha" [ref=f1e349] [cursor=pointer]
                - row [ref=f1e351]:
                  - cell "P-0007" [ref=f1e352]
                  - cell "RN Rute Almeida Nogueira (11) 90000-0007" [ref=f1e353]:
                    - generic [ref=f1e354]:
                      - generic [ref=f1e355]: RN
                      - generic [ref=f1e356]:
                        - strong [ref=f1e357]: Rute Almeida Nogueira
                        - text: (11) 90000-0007
                  - cell "Membro congregado" [ref=f1e358]: Membrocongregado
                  - cell "Igreja Betel" [ref=f1e359]
                  - cell "sem nascimento sem foto" [ref=f1e360]:
                    - generic [ref=f1e361]: sem nascimento
                    - generic [ref=f1e364]: sem foto
                  - cell "ativo" [ref=f1e367]
                  - cell [ref=f1e371]:
                    - button "Ficha" [ref=f1e374] [cursor=pointer]
                - row [ref=f1e376]:
                  - cell "P-0008" [ref=f1e377]
                  - cell "TF Tiago Henrique Ferreira (11) 90000-0008" [ref=f1e378]:
                    - generic [ref=f1e379]:
                      - generic [ref=f1e380]: TF
                      - generic [ref=f1e381]:
                        - strong [ref=f1e382]: Tiago Henrique Ferreira
                        - text: (11) 90000-0008
                  - cell "Auxiliar membro" [ref=f1e383]: Auxiliarmembro
                  - cell "Igreja Betel" [ref=f1e384]
                  - cell "sem nascimento sem foto" [ref=f1e385]:
                    - generic [ref=f1e386]: sem nascimento
                    - generic [ref=f1e389]: sem foto
                  - cell "ativo" [ref=f1e392]
                  - cell [ref=f1e396]:
                    - button "Ficha" [ref=f1e399] [cursor=pointer]
                - row [ref=f1e401]:
                  - cell "P-0009" [ref=f1e402]
                  - cell "BP Beatriz Cardoso Pires (11) 90000-0009" [ref=f1e403]:
                    - generic [ref=f1e404]:
                      - generic [ref=f1e405]: BP
                      - generic [ref=f1e406]:
                        - strong [ref=f1e407]: Beatriz Cardoso Pires
                        - text: (11) 90000-0009
                  - cell "Membro membro" [ref=f1e408]: Membromembro
                  - cell "Sede do Ministério" [ref=f1e409]
                  - cell "sem nascimento sem foto" [ref=f1e410]:
                    - generic [ref=f1e411]: sem nascimento
                    - generic [ref=f1e414]: sem foto
                  - cell "ativo" [ref=f1e417]
                  - cell [ref=f1e421]:
                    - button "Ficha" [ref=f1e424] [cursor=pointer]
                - row [ref=f1e426]:
                  - cell "P-0010" [ref=f1e427]
                  - cell "MT Marcos Vinícius Teles (11) 90000-0010" [ref=f1e428]:
                    - generic [ref=f1e429]:
                      - generic [ref=f1e430]: MT
                      - generic [ref=f1e431]:
                        - strong [ref=f1e432]: Marcos Vinícius Teles
                        - text: (11) 90000-0010
                  - cell "Membro candidato-batismo" [ref=f1e433]: Membrocandidato-batismo
                  - cell "Igreja de Vila Constância" [ref=f1e434]
                  - cell "sem foto" [ref=f1e435]
                  - cell "ativo" [ref=f1e439]
                  - cell [ref=f1e443]:
                    - button "Ficha" [ref=f1e446] [cursor=pointer]
                - row [ref=f1e448]:
                  - cell "P-0011" [ref=f1e449]
                  - cell "MR Maria Fernanda Ribeiro (11) 90000-0011" [ref=f1e450]:
                    - generic [ref=f1e451]:
                      - generic [ref=f1e452]: MR
                      - generic [ref=f1e453]:
                        - strong [ref=f1e454]: Maria Fernanda Ribeiro
                        - text: (11) 90000-0011
                  - cell "Membro membro" [ref=f1e455]: Membromembro
                  - cell "Igreja Monte Horebe" [ref=f1e456]
                  - cell "sem foto" [ref=f1e457]
                  - cell "ativo" [ref=f1e461]
                  - cell [ref=f1e465]:
                    - button "Ficha" [ref=f1e468] [cursor=pointer]
                - row [ref=f1e470]:
                  - cell "P-0012" [ref=f1e471]
                  - cell "CR Cícero Botelho Reis (11) 90000-0012" [ref=f1e472]:
                    - generic [ref=f1e473]:
                      - generic [ref=f1e474]: CR
                      - generic [ref=f1e475]:
                        - strong [ref=f1e476]: Cícero Botelho Reis
                        - text: (11) 90000-0012
                  - cell "Membro membro" [ref=f1e477]: Membromembro
                  - cell "Sede do Ministério" [ref=f1e478]
                  - cell "sem nascimento sem foto" [ref=f1e479]:
                    - generic [ref=f1e480]: sem nascimento
                    - generic [ref=f1e483]: sem foto
                  - cell "ativo" [ref=f1e486]
                  - cell [ref=f1e490]:
                    - button "Ficha" [ref=f1e493] [cursor=pointer]
                - row [ref=f1e495]:
                  - cell "P-0013" [ref=f1e496]
                  - cell "DF Débora Lins Freire (11) 90000-0013" [ref=f1e497]:
                    - generic [ref=f1e498]:
                      - generic [ref=f1e499]: DF
                      - generic [ref=f1e500]:
                        - strong [ref=f1e501]: Débora Lins Freire
                        - text: (11) 90000-0013
                  - cell "Secretária membro" [ref=f1e502]: Secretáriamembro
                  - cell "Sede Setorial Cidade Ademar" [ref=f1e503]
                  - cell "sem nascimento sem foto" [ref=f1e504]:
                    - generic [ref=f1e505]: sem nascimento
                    - generic [ref=f1e508]: sem foto
                  - cell "ativo" [ref=f1e511]
                  - cell [ref=f1e515]:
                    - button "Ficha" [ref=f1e518] [cursor=pointer]
                - row [ref=f1e520]:
                  - cell "P-0014" [ref=f1e521]
                  - cell "SB Sônia Regina Batista (11) 90000-0014" [ref=f1e522]:
                    - generic [ref=f1e523]:
                      - generic [ref=f1e524]: SB
                      - generic [ref=f1e525]:
                        - strong [ref=f1e526]: Sônia Regina Batista
                        - text: (11) 90000-0014
                  - cell "Secretária membro" [ref=f1e527]: Secretáriamembro
                  - cell "Igreja de Vila Constância" [ref=f1e528]
                  - cell "sem foto" [ref=f1e529]
                  - cell "ativo" [ref=f1e533]
                  - cell [ref=f1e537]:
                    - button "Ficha" [ref=f1e540] [cursor=pointer]
                - row [ref=f1e542]:
                  - cell "P-0015" [ref=f1e543]
                  - cell "DM Daniel Moraes (11) 90000-0015" [ref=f1e544]:
                    - generic [ref=f1e545]:
                      - generic [ref=f1e546]: DM
                      - generic [ref=f1e547]:
                        - strong [ref=f1e548]: Daniel Moraes
                        - text: (11) 90000-0015
                  - cell "Presbítero membro" [ref=f1e549]: Presbíteromembro
                  - cell "Igreja de Vila Constância" [ref=f1e550]
                  - cell "sem nascimento sem foto" [ref=f1e551]:
                    - generic [ref=f1e552]: sem nascimento
                    - generic [ref=f1e555]: sem foto
                  - cell "ativo" [ref=f1e558]
                  - cell [ref=f1e562]:
                    - button "Ficha" [ref=f1e565] [cursor=pointer]
                - row [ref=f1e567]:
                  - cell "P-0016" [ref=f1e568]
                  - cell "SD Solange Aparecida Diniz (11) 90000-0016" [ref=f1e569]:
                    - generic [ref=f1e570]:
                      - generic [ref=f1e571]: SD
                      - generic [ref=f1e572]:
                        - strong [ref=f1e573]: Solange Aparecida Diniz
                        - text: (11) 90000-0016
                  - cell "Auxiliar membro" [ref=f1e574]: Auxiliarmembro
                  - cell "Igreja Betel" [ref=f1e575]
                  - cell "sem nascimento sem foto" [ref=f1e576]:
                    - generic [ref=f1e577]: sem nascimento
                    - generic [ref=f1e580]: sem foto
                  - cell "ativo" [ref=f1e583]
                  - cell [ref=f1e587]:
                    - button "Ficha" [ref=f1e590] [cursor=pointer]
                - row [ref=f1e592]:
                  - cell "P-0017" [ref=f1e593]
                  - cell "RA Rafael Costa Almeida (11) 90000-0017" [ref=f1e594]:
                    - generic [ref=f1e595]:
                      - generic [ref=f1e596]: RA
                      - generic [ref=f1e597]:
                        - strong [ref=f1e598]: Rafael Costa Almeida
                        - text: (11) 90000-0017
                  - cell "Auxiliar membro" [ref=f1e599]: Auxiliarmembro
                  - cell "Igreja de Vila Constância" [ref=f1e600]
                  - cell "sem foto" [ref=f1e601]
                  - cell "ativo" [ref=f1e605]
                  - cell [ref=f1e609]:
                    - button "Ficha" [ref=f1e612] [cursor=pointer]
                - row [ref=f1e614]:
                  - cell "P-0018" [ref=f1e615]
                  - cell "PV Priscila Nunes Valério (11) 90000-0018" [ref=f1e616]:
                    - generic [ref=f1e617]:
                      - generic [ref=f1e618]: PV
                      - generic [ref=f1e619]:
                        - strong [ref=f1e620]: Priscila Nunes Valério
                        - text: (11) 90000-0018
                  - cell "Membro membro" [ref=f1e621]: Membromembro
                  - cell "Igreja de Vila Constância" [ref=f1e622]
                  - cell "sem foto" [ref=f1e623]
                  - cell "ativo" [ref=f1e627]
                  - cell [ref=f1e631]:
                    - button "Ficha" [ref=f1e634] [cursor=pointer]
                - row [ref=f1e636]:
                  - cell "P-0019" [ref=f1e637]
                  - cell "GP Gabriel Santana Pires (11) 90000-0019" [ref=f1e638]:
                    - generic [ref=f1e639]:
                      - generic [ref=f1e640]: GP
                      - generic [ref=f1e641]:
                        - strong [ref=f1e642]: Gabriel Santana Pires
                        - text: (11) 90000-0019
                  - cell "Membro membro" [ref=f1e643]: Membromembro
                  - cell "Igreja de Vila Constância" [ref=f1e644]
                  - cell "sem foto" [ref=f1e645]
                  - cell "ativo" [ref=f1e649]
                  - cell [ref=f1e653]:
                    - button "Ficha" [ref=f1e656] [cursor=pointer]
                - row [ref=f1e658]:
                  - cell "P-0020" [ref=f1e659]
                  - cell "LR Larissa Monteiro Rezende (11) 90000-0020" [ref=f1e660]:
                    - generic [ref=f1e661]:
                      - generic [ref=f1e662]: LR
                      - generic [ref=f1e663]:
                        - strong [ref=f1e664]: Larissa Monteiro Rezende
                        - text: (11) 90000-0020
                  - cell "Membro congregado" [ref=f1e665]: Membrocongregado
                  - cell "Igreja de Vila Constância" [ref=f1e666]
                  - cell "sem foto" [ref=f1e667]
                  - cell "ativo" [ref=f1e671]
                  - cell [ref=f1e675]:
                    - button "Ficha" [ref=f1e678] [cursor=pointer]
                - row [ref=f1e680]:
                  - cell "P-0021" [ref=f1e681]
                  - cell "EC Eunice Barbosa Cavalcante (11) 90000-0021" [ref=f1e682]:
                    - generic [ref=f1e683]:
                      - generic [ref=f1e684]: EC
                      - generic [ref=f1e685]:
                        - strong [ref=f1e686]: Eunice Barbosa Cavalcante
                        - text: (11) 90000-0021
                  - cell "Membro membro" [ref=f1e687]: Membromembro
                  - cell "Igreja de Vila Constância" [ref=f1e688]
                  - cell "sem foto" [ref=f1e689]
                  - cell "ativo" [ref=f1e693]
                  - cell [ref=f1e697]:
                    - button "Ficha" [ref=f1e700] [cursor=pointer]
                - row [ref=f1e702]:
                  - cell "P-0022" [ref=f1e703]
                  - cell "RP Raquel Domingues Pinto (11) 90000-0022" [ref=f1e704]:
                    - generic [ref=f1e705]:
                      - generic [ref=f1e706]: RP
                      - generic [ref=f1e707]:
                        - strong [ref=f1e708]: Raquel Domingues Pinto
                        - text: (11) 90000-0022
                  - cell "Membro membro" [ref=f1e709]: Membromembro
                  - cell "Igreja de Vila Constância" [ref=f1e710]
                  - cell "sem foto" [ref=f1e711]
                  - cell "ativo" [ref=f1e715]
                  - cell [ref=f1e719]:
                    - button "Ficha" [ref=f1e722] [cursor=pointer]
                - row [ref=f1e724]:
                  - cell "P-0023" [ref=f1e725]
                  - cell "AM Andréia Cristina Melo (11) 90000-0023" [ref=f1e726]:
                    - generic [ref=f1e727]:
                      - generic [ref=f1e728]: AM
                      - generic [ref=f1e729]:
                        - strong [ref=f1e730]: Andréia Cristina Melo
                        - text: (11) 90000-0023
                  - cell "Membro membro" [ref=f1e731]: Membromembro
                  - cell "Igreja de Vila Constância" [ref=f1e732]
                  - cell "sem foto" [ref=f1e733]
                  - cell "ativo" [ref=f1e737]
                  - cell [ref=f1e741]:
                    - button "Ficha" [ref=f1e744] [cursor=pointer]
                - row [ref=f1e746]:
                  - cell "P-0024" [ref=f1e747]
                  - cell "JC Jéssica Ribeiro Coutinho (11) 90000-0024" [ref=f1e748]:
                    - generic [ref=f1e749]:
                      - generic [ref=f1e750]: JC
                      - generic [ref=f1e751]:
                        - strong [ref=f1e752]: Jéssica Ribeiro Coutinho
                        - text: (11) 90000-0024
                  - cell "Membro membro" [ref=f1e753]: Membromembro
                  - cell "Igreja de Vila Constância" [ref=f1e754]
                  - cell "sem foto" [ref=f1e755]
                  - cell "ativo" [ref=f1e759]
                  - cell [ref=f1e763]:
                    - button "Ficha" [ref=f1e766] [cursor=pointer]
                - row [ref=f1e768]:
                  - cell "P-0025" [ref=f1e769]
                  - cell "PF Patrícia Gomes Farias (11) 90000-0025" [ref=f1e770]:
                    - generic [ref=f1e771]:
                      - generic [ref=f1e772]: PF
                      - generic [ref=f1e773]:
                        - strong [ref=f1e774]: Patrícia Gomes Farias
                        - text: (11) 90000-0025
                  - cell "Membro membro" [ref=f1e775]: Membromembro
                  - cell "Igreja de Vila Constância" [ref=f1e776]
                  - cell "sem foto" [ref=f1e777]
                  - cell "ativo" [ref=f1e781]
                  - cell [ref=f1e785]:
                    - button "Ficha" [ref=f1e788] [cursor=pointer]
                - row [ref=f1e790]:
                  - cell "P-0026" [ref=f1e791]
                  - cell "RL Renata Souza Leitão (11) 90000-0026" [ref=f1e792]:
                    - generic [ref=f1e793]:
                      - generic [ref=f1e794]: RL
                      - generic [ref=f1e795]:
                        - strong [ref=f1e796]: Renata Souza Leitão
                        - text: (11) 90000-0026
                  - cell "Membro congregado" [ref=f1e797]: Membrocongregado
                  - cell "Igreja de Vila Constância" [ref=f1e798]
                  - cell "sem foto" [ref=f1e799]
                  - cell "ativo" [ref=f1e803]
                  - cell [ref=f1e807]:
                    - button "Ficha" [ref=f1e810] [cursor=pointer]
                - row [ref=f1e812]:
                  - cell "P-0027" [ref=f1e813]
                  - cell "VP Vitor Hugo Almeida Prado (11) 90000-0027" [ref=f1e814]:
                    - generic [ref=f1e815]:
                      - generic [ref=f1e816]: VP
                      - generic [ref=f1e817]:
                        - strong [ref=f1e818]: Vitor Hugo Almeida Prado
                        - text: (11) 90000-0027
                  - cell "Membro membro" [ref=f1e819]: Membromembro
                  - cell "Igreja de Vila Constância" [ref=f1e820]
                  - cell "sem foto" [ref=f1e821]
                  - cell "ativo" [ref=f1e825]
                  - cell [ref=f1e829]:
                    - button "Ficha" [ref=f1e832] [cursor=pointer]
                - row [ref=f1e834]:
                  - cell "P-0028" [ref=f1e835]
                  - cell "CS Camila Duarte Serrano (11) 90000-0028" [ref=f1e836]:
                    - generic [ref=f1e837]:
                      - generic [ref=f1e838]: CS
                      - generic [ref=f1e839]:
                        - strong [ref=f1e840]: Camila Duarte Serrano
                        - text: (11) 90000-0028
                  - cell "Membro congregado" [ref=f1e841]: Membrocongregado
                  - cell "Igreja de Vila Constância" [ref=f1e842]
                  - cell "sem foto" [ref=f1e843]
                  - cell "ativo" [ref=f1e847]
                  - cell [ref=f1e851]:
                    - button "Ficha" [ref=f1e854] [cursor=pointer]
                - row [ref=f1e856]:
                  - cell "P-0029" [ref=f1e857]
                  - cell "IR Igor Nascimento Rios (11) 90000-0029" [ref=f1e858]:
                    - generic [ref=f1e859]:
                      - generic [ref=f1e860]: IR
                      - generic [ref=f1e861]:
                        - strong [ref=f1e862]: Igor Nascimento Rios
                        - text: (11) 90000-0029
                  - cell "Membro membro" [ref=f1e863]: Membromembro
                  - cell "Igreja de Vila Constância" [ref=f1e864]
                  - cell "sem foto" [ref=f1e865]
                  - cell "ativo" [ref=f1e869]
                  - cell [ref=f1e873]:
                    - button "Ficha" [ref=f1e876] [cursor=pointer]
                - row [ref=f1e878]:
                  - cell "P-0030" [ref=f1e879]
                  - cell "MC Marta Silveira Campos (11) 90000-0030" [ref=f1e880]:
                    - generic [ref=f1e881]:
                      - generic [ref=f1e882]: MC
                      - generic [ref=f1e883]:
                        - strong [ref=f1e884]: Marta Silveira Campos
                        - text: (11) 90000-0030
                  - cell "Membro membro" [ref=f1e885]: Membromembro
                  - cell "Igreja Monte Horebe" [ref=f1e886]
                  - cell "sem foto" [ref=f1e887]
                  - cell "ativo" [ref=f1e891]
                  - cell [ref=f1e895]:
                    - button "Ficha" [ref=f1e898] [cursor=pointer]
                - row [ref=f1e900]:
                  - cell "P-0031" [ref=f1e901]
                  - cell "AB Anderson Luiz Barbosa (11) 90000-0031" [ref=f1e902]:
                    - generic [ref=f1e903]:
                      - generic [ref=f1e904]: AB
                      - generic [ref=f1e905]:
                        - strong [ref=f1e906]: Anderson Luiz Barbosa
                        - text: (11) 90000-0031
                  - cell "Auxiliar membro" [ref=f1e907]: Auxiliarmembro
                  - cell "Igreja Monte Horebe" [ref=f1e908]
                  - cell "sem foto" [ref=f1e909]
                  - cell "ativo" [ref=f1e913]
                  - cell [ref=f1e917]:
                    - button "Ficha" [ref=f1e920] [cursor=pointer]
                - row [ref=f1e922]:
                  - cell "P-0032" [ref=f1e923]
                  - cell "FV Felipe Arruda Vasques (11) 90000-0032" [ref=f1e924]:
                    - generic [ref=f1e925]:
                      - generic [ref=f1e926]: FV
                      - generic [ref=f1e927]:
                        - strong [ref=f1e928]: Felipe Arruda Vasques
                        - text: (11) 90000-0032
                  - cell "Membro membro" [ref=f1e929]: Membromembro
                  - cell "Sede Setorial Cidade Ademar" [ref=f1e930]
                  - cell "sem foto" [ref=f1e931]
                  - cell "ativo" [ref=f1e935]
                  - cell [ref=f1e939]:
                    - button "Ficha" [ref=f1e942] [cursor=pointer]
                - row [ref=f1e944]:
                  - cell "P-0033" [ref=f1e945]
                  - cell "NC Natália Regina Cury (11) 90000-0033" [ref=f1e946]:
                    - generic [ref=f1e947]:
                      - generic [ref=f1e948]: NC
                      - generic [ref=f1e949]:
                        - strong [ref=f1e950]: Natália Regina Cury
                        - text: (11) 90000-0033
                  - cell "Membro membro" [ref=f1e951]: Membromembro
                  - cell "Sede Setorial Cidade Ademar" [ref=f1e952]
                  - cell "sem foto" [ref=f1e953]
                  - cell "ativo" [ref=f1e957]
                  - cell [ref=f1e961]:
                    - button "Ficha" [ref=f1e964] [cursor=pointer]
                - row [ref=f1e966]:
                  - cell "P-0034" [ref=f1e967]
                  - cell "CB Cristina Alves Barboza (11) 90000-0034" [ref=f1e968]:
                    - generic [ref=f1e969]:
                      - generic [ref=f1e970]: CB
                      - generic [ref=f1e971]:
                        - strong [ref=f1e972]: Cristina Alves Barboza
                        - text: (11) 90000-0034
                  - cell "Membro membro" [ref=f1e973]: Membromembro
                  - cell "Igreja Betel" [ref=f1e974]
                  - cell "sem foto" [ref=f1e975]
                  - cell "ativo" [ref=f1e979]
                  - cell [ref=f1e983]:
                    - button "Ficha" [ref=f1e986] [cursor=pointer]
                - row [ref=f1e988]:
                  - cell "P-0035" [ref=f1e989]
                  - cell "SR Samuel Costa Reis (11) 90000-0035" [ref=f1e990]:
                    - generic [ref=f1e991]:
                      - generic [ref=f1e992]: SR
                      - generic [ref=f1e993]:
                        - strong [ref=f1e994]: Samuel Costa Reis
                        - text: (11) 90000-0035
                  - cell "Membro membro" [ref=f1e995]: Membromembro
                  - cell "Igreja de Vila Constância" [ref=f1e996]
                  - cell "sem foto" [ref=f1e997]
                  - cell "ativo" [ref=f1e1001]
                  - cell [ref=f1e1005]:
                    - button "Ficha" [ref=f1e1008] [cursor=pointer]
                - row [ref=f1e1010]:
                  - cell "P-0036" [ref=f1e1011]
                  - cell "PE Pessoa E2E (11) 90000-9999" [ref=f1e1012]:
                    - generic [ref=f1e1013]:
                      - generic [ref=f1e1014]: PE
                      - generic [ref=f1e1015]:
                        - strong [ref=f1e1016]: Pessoa E2E
                        - text: (11) 90000-9999
                  - cell "Membro membro" [ref=f1e1017]: Membromembro
                  - cell "Sede do Ministério" [ref=f1e1018]
                  - cell "sem nascimento sem foto" [ref=f1e1019]:
                    - generic [ref=f1e1020]: sem nascimento
                    - generic [ref=f1e1023]: sem foto
                  - cell "ativo" [ref=f1e1026]
                  - cell [ref=f1e1030]:
                    - button "Ficha" [ref=f1e1033] [cursor=pointer]
  - generic:
    - generic "Notificações"
  - button "Abrir contexto de demonstração" [ref=f1e1035] [cursor=pointer]:
    - generic [ref=f1e1037]: Contexto
```

# Test source

```ts
  1  | import { expect, type Page } from '@playwright/test';
  2  | 
  3  | const LEGACY_PROFILE_IDS: Record<string, string> = {
  4  |   'admin-instancia': 'administrador:sede-ministerio',
  5  |   'secretaria-principal': 'secretaria:sede-ministerio',
  6  |   'secretaria-setorial': 'secretaria:sede-setorial',
  7  |   'secretaria-setorial-sul': 'secretaria:sede-setorial:setor-sul',
  8  |   'secretaria-local': 'secretaria:igreja',
  9  |   'pastor-dirigente': 'pastor:igreja',
  10 |   'tesouraria-local': 'tesouraria:igreja',
  11 |   'tesouraria-setorial': 'tesouraria:sede-setorial',
  12 |   'coordenador-departamento': 'coordenador:sede-setorial',
  13 |   'lider-ministerio': 'lider:igreja',
  14 |   multiplo: 'secretaria:igreja'
  15 | };
  16 | 
  17 | function profileParts(profileId: string): { role: string; level: string } {
  18 |   const normalized = LEGACY_PROFILE_IDS[profileId] ?? profileId;
  19 |   const [role, level, scope] = normalized.split(':');
  20 |   if (scope) {
  21 |     throw new Error(`loginAs não preserva variantes concretas de escopo: ${profileId}`);
  22 |   }
  23 |   return { role, level };
  24 | }
  25 | 
  26 | export async function openMockDock(page: Page): Promise<void> {
  27 |   const trigger = page.getByRole('button', { name: /Abrir contexto de demonstração/ });
  28 |   if ((await trigger.getAttribute('aria-expanded')) !== 'true') {
  29 |     await trigger.click();
  30 |   }
  31 |   await expect(page.locator('#mock-context-panel')).toBeVisible();
  32 | }
  33 | 
  34 | export async function closeMockDock(page: Page): Promise<void> {
  35 |   const collapse = page.getByRole('button', { name: /Fechar contexto de demonstração/ });
  36 |   if (await collapse.isVisible()) {
  37 |     await collapse.click();
  38 |   }
  39 |   await expect(page.locator('#mock-context-panel')).toHaveCount(0);
  40 | }
  41 | 
  42 | export async function openUserMenu(page: Page): Promise<void> {
> 43 |   await page.getByRole('button', { name: 'Abrir menu do usuário' }).click();
     |                                                                     ^ Error: locator.click: Test timeout of 30000ms exceeded.
  44 |   await expect(page.getByRole('button', { name: /Restaurar dados iniciais/ })).toBeVisible();
  45 | }
  46 | 
  47 | export async function chooseSelect(page: Page, inputId: string, option: string): Promise<void> {
  48 |   await openMockDock(page);
  49 |   await page.locator(`#${inputId}`).click();
  50 |   await page.locator('.p-select-option').filter({ hasText: option }).first().click();
  51 |   await expect(page.locator(`#${inputId}`)).toContainText(option);
  52 | }
  53 | 
  54 | export async function chooseSimulation(page: Page, option: 'normal' | 'lento' | 'erro' | 'vazio'): Promise<void> {
  55 |   const labels: Record<string, string> = {
  56 |     normal: 'Normal',
  57 |     lento: 'Carregamento lento',
  58 |     erro: 'Erro de carregamento',
  59 |     vazio: 'Sem registros'
  60 |   };
  61 |   await openMockDock(page);
  62 |   const advanced = page.locator('#mock-simulation-details');
  63 |   if ((await advanced.getAttribute('open')) === null) {
  64 |     await advanced.locator('summary').click();
  65 |   }
  66 |   await chooseSelect(page, 'simulacao-select', labels[option]);
  67 | }
  68 | 
  69 | export async function chooseLevel(page: Page, option: string): Promise<void> {
  70 |   await chooseSelect(page, 'level-select', option);
  71 | }
  72 | 
  73 | export async function chooseRole(page: Page, option: string): Promise<void> {
  74 |   await chooseSelect(page, 'role-select', option);
  75 | }
  76 | 
  77 | export async function openLoginDemo(page: Page): Promise<void> {
  78 |   const drawer = page.locator('#login-demo-drawer');
  79 |   if ((await drawer.getAttribute('open')) === null) {
  80 |     await drawer.locator('summary').click();
  81 |   }
  82 |   await expect(page.locator('#login-level')).toBeVisible();
  83 | }
  84 | 
  85 | export async function loginAs(page: Page, profileId: string): Promise<void> {
  86 |   const { role, level } = profileParts(profileId);
  87 |   await page.goto('/entrar');
  88 |   await openLoginDemo(page);
  89 |   await page.locator('#login-level').selectOption(level);
  90 |   await page.locator('#login-role').selectOption(role);
  91 |   await page.getByRole('button', { name: 'Entrar' }).click();
  92 | }
  93 | 
```