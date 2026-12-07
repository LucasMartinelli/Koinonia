# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: hierarquia.spec.ts >> fluxos hierárquicos — administração, setor e igreja >> transferência entre setores bloqueia aceite fora da custódia do destino
- Location: e2e/hierarquia.spec.ts:37:3

# Error details

```
Error: locator.selectOption: Error: Element is not a <select> element
Call log:
  - waiting for locator('#request-type')
    - locator resolved to <span pc40="" pc41="" data-p="" tabindex="0" role="combobox" id="request-type" aria-disabled="false" aria-expanded="false" class="p-select-label" data-pc-id="pc40 pc41" aria-haspopup="listbox" data-pc-section="label" aria-label="Carta de transferência">…</span>
  - attempting select option action
    - waiting for element to be visible and enabled

```

# Page snapshot

```yaml
- generic [active] [ref=f1e1]:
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
              - generic "Pessoas" [ref=f1e110]:
                - generic [ref=f1e111]:
                  - heading "Pessoas" [level=1] [ref=f1e113]
                  - generic [ref=f1e114]:
                    - button "Ações administrativas" [ref=f1e116] [cursor=pointer]:
                      - text: Ações administrativas
                      - generic [aria-hidden] [ref=f1e117]: 
                    - button " Nova pessoa" [ref=f1e120] [cursor=pointer]:
                      - generic [ref=f1e121]: 
                      - generic [ref=f1e122]: Nova pessoa
              - navigation "Visões do módulo Pessoas" [ref=f1e123]:
                - button "Pessoas 31" [pressed] [ref=f1e124] [cursor=pointer]:
                  - text: Pessoas
                  - generic [ref=f1e125]: "31"
                - button "Aniversariantes 5" [ref=f1e126] [cursor=pointer]:
                  - text: Aniversariantes
                  - generic [ref=f1e127]: "5"
              - generic [ref=f1e128]:
                - generic [ref=f1e129]:
                  - generic [aria-hidden]: 
                  - searchbox "Buscar pessoa" [ref=f1e130]
                - button "Vínculo " [ref=f1e132] [cursor=pointer]:
                  - text: Vínculo
                  - generic [ref=f1e133]: 
                - button "Cargo ou função " [ref=f1e135] [cursor=pointer]:
                  - text: Cargo ou função
                  - generic [ref=f1e136]: 
                - button "Situação " [ref=f1e138] [cursor=pointer]:
                  - text: Situação
                  - generic [ref=f1e139]: 
                - button "Pendências " [ref=f1e141] [cursor=pointer]:
                  - text: Pendências
                  - generic [ref=f1e142]: 
                - button "Igreja " [ref=f1e144] [cursor=pointer]:
                  - text: Igreja
                  - generic [ref=f1e145]: 
                - button "Nome A–Z" [ref=f1e147] [cursor=pointer]
                - generic [ref=f1e148]: 31 pessoas
              - group "Segmentos rápidos" [ref=f1e149]:
                - button "Todas 31" [ref=f1e150] [cursor=pointer]:
                  - text: Todas
                  - generic [ref=f1e151]: "31"
                - button "Membros 26" [ref=f1e152] [cursor=pointer]:
                  - text: Membros
                  - generic [ref=f1e153]: "26"
                - button "Congregados 4" [ref=f1e154] [cursor=pointer]:
                  - text: Congregados
                  - generic [ref=f1e155]: "4"
                - button "Candidatos a batismo 1" [ref=f1e156] [cursor=pointer]:
                  - text: Candidatos a batismo
                  - generic [ref=f1e157]: "1"
                - button "Em revisão 1" [ref=f1e158] [cursor=pointer]:
                  - text: Em revisão
                  - generic [ref=f1e159]: "1"
              - table [ref=f1e161]:
                - rowgroup [ref=f1e162]:
                  - row [ref=f1e163]:
                    - columnheader "Pessoa" [ref=f1e164]
                    - columnheader "Vínculo" [ref=f1e165]
                    - columnheader "Cargo ou função" [ref=f1e166]
                    - columnheader "Situação" [ref=f1e167]
                    - columnheader "Pendências" [ref=f1e168]
                    - columnheader "Igreja" [ref=f1e169]
                    - columnheader "Ações" [ref=f1e170]
                - rowgroup [ref=f1e172]:
                  - row [ref=f1e173] [cursor=pointer]:
                    - cell "AB Anderson Luiz Barbosa P-0031" [ref=f1e174]:
                      - generic [ref=f1e175]:
                        - generic [ref=f1e176]: AB
                        - generic [ref=f1e177]:
                          - button "Anderson Luiz Barbosa" [ref=f1e178]
                          - generic [ref=f1e179]: P-0031
                    - cell "Membro" [ref=f1e180]
                    - cell "Auxiliar" [ref=f1e181]
                    - cell "Ativo" [ref=f1e182]
                    - cell "—" [ref=f1e185]
                    - cell "Igreja Monte Horebe" [ref=f1e186]
                    - cell [ref=f1e187]:
                      - button "Abrir ações de Anderson Luiz Barbosa" [ref=f1e188]:
                        - generic [ref=f1e189]: 
                  - row [ref=f1e190] [cursor=pointer]:
                    - cell "AM Andréia Cristina Melo P-0023" [ref=f1e191]:
                      - generic [ref=f1e192]:
                        - generic [ref=f1e193]: AM
                        - generic [ref=f1e194]:
                          - button "Andréia Cristina Melo" [ref=f1e195]
                          - generic [ref=f1e196]: P-0023
                    - cell "Membro" [ref=f1e197]
                    - cell "—" [ref=f1e198]
                    - cell "Ativo" [ref=f1e199]
                    - cell "—" [ref=f1e202]
                    - cell "Igreja de Vila Constância" [ref=f1e203]
                    - cell [ref=f1e204]:
                      - button "Abrir ações de Andréia Cristina Melo" [ref=f1e205]:
                        - generic [ref=f1e206]: 
                  - row [ref=f1e207] [cursor=pointer]:
                    - cell "CS Camila Duarte Serrano P-0028" [ref=f1e208]:
                      - generic [ref=f1e209]:
                        - generic [ref=f1e210]: CS
                        - generic [ref=f1e211]:
                          - button "Camila Duarte Serrano" [ref=f1e212]
                          - generic [ref=f1e213]: P-0028
                    - cell "Congregado" [ref=f1e214]
                    - cell "—" [ref=f1e215]
                    - cell "Ativo" [ref=f1e216]
                    - cell "—" [ref=f1e219]
                    - cell "Igreja de Vila Constância" [ref=f1e220]
                    - cell [ref=f1e221]:
                      - button "Abrir ações de Camila Duarte Serrano" [ref=f1e222]:
                        - generic [ref=f1e223]: 
                  - row [ref=f1e224] [cursor=pointer]:
                    - cell "CB Cristina Alves Barboza P-0034" [ref=f1e225]:
                      - generic [ref=f1e226]:
                        - generic [ref=f1e227]: CB
                        - generic [ref=f1e228]:
                          - button "Cristina Alves Barboza" [ref=f1e229]
                          - generic [ref=f1e230]: P-0034
                    - cell "Membro" [ref=f1e231]
                    - cell "—" [ref=f1e232]
                    - cell "Ativo" [ref=f1e233]
                    - cell "—" [ref=f1e236]
                    - cell "Igreja Betel" [ref=f1e237]
                    - cell [ref=f1e238]:
                      - button "Abrir ações de Cristina Alves Barboza" [ref=f1e239]:
                        - generic [ref=f1e240]: 
                  - row [ref=f1e241] [cursor=pointer]:
                    - cell "DM Daniel Moraes P-0015" [ref=f1e242]:
                      - generic [ref=f1e243]:
                        - generic [ref=f1e244]: DM
                        - generic [ref=f1e245]:
                          - button "Daniel Moraes" [ref=f1e246]
                          - generic [ref=f1e247]: P-0015
                    - cell "Membro" [ref=f1e248]
                    - cell "Presbítero" [ref=f1e249]
                    - cell "Ativo" [ref=f1e250]
                    - cell "1 pendência" [ref=f1e253]:
                      - generic "Data de nascimento não informada" [ref=f1e254]: 1 pendência
                    - cell "Igreja de Vila Constância" [ref=f1e255]
                    - cell [ref=f1e256]:
                      - button "Abrir ações de Daniel Moraes" [ref=f1e257]:
                        - generic [ref=f1e258]: 
                  - row [ref=f1e259] [cursor=pointer]:
                    - cell "DF Débora Lins Freire P-0013" [ref=f1e260]:
                      - generic [ref=f1e261]:
                        - generic [ref=f1e262]: DF
                        - generic [ref=f1e263]:
                          - button "Débora Lins Freire" [ref=f1e264]
                          - generic [ref=f1e265]: P-0013
                    - cell "Membro" [ref=f1e266]
                    - cell "Secretária" [ref=f1e267]
                    - cell "Ativo" [ref=f1e268]
                    - cell "1 pendência" [ref=f1e271]:
                      - generic "Data de nascimento não informada" [ref=f1e272]: 1 pendência
                    - cell "Sede Setorial Cidade Ademar" [ref=f1e273]
                    - cell [ref=f1e274]:
                      - button "Abrir ações de Débora Lins Freire" [ref=f1e275]:
                        - generic [ref=f1e276]: 
                  - row [ref=f1e277] [cursor=pointer]:
                    - cell "EC Eunice Barbosa Cavalcante P-0021" [ref=f1e278]:
                      - generic [ref=f1e279]:
                        - generic [ref=f1e280]: EC
                        - generic [ref=f1e281]:
                          - button "Eunice Barbosa Cavalcante" [ref=f1e282]
                          - generic [ref=f1e283]: P-0021
                    - cell "Membro" [ref=f1e284]
                    - cell "—" [ref=f1e285]
                    - cell "Ativo" [ref=f1e286]
                    - cell "—" [ref=f1e289]
                    - cell "Igreja de Vila Constância" [ref=f1e290]
                    - cell [ref=f1e291]:
                      - button "Abrir ações de Eunice Barbosa Cavalcante" [ref=f1e292]:
                        - generic [ref=f1e293]: 
                  - row [ref=f1e294] [cursor=pointer]:
                    - cell "FV Felipe Arruda Vasques P-0032" [ref=f1e295]:
                      - generic [ref=f1e296]:
                        - generic [ref=f1e297]: FV
                        - generic [ref=f1e298]:
                          - button "Felipe Arruda Vasques" [ref=f1e299]
                          - generic [ref=f1e300]: P-0032
                    - cell "Membro" [ref=f1e301]
                    - cell "—" [ref=f1e302]
                    - cell "Ativo" [ref=f1e303]
                    - cell "—" [ref=f1e306]
                    - cell "Sede Setorial Cidade Ademar" [ref=f1e307]
                    - cell [ref=f1e308]:
                      - button "Abrir ações de Felipe Arruda Vasques" [ref=f1e309]:
                        - generic [ref=f1e310]: 
                  - row [ref=f1e311] [cursor=pointer]:
                    - cell "GP Gabriel Santana Pires P-0019" [ref=f1e312]:
                      - generic [ref=f1e313]:
                        - generic [ref=f1e314]: GP
                        - generic [ref=f1e315]:
                          - button "Gabriel Santana Pires" [ref=f1e316]
                          - generic [ref=f1e317]: P-0019
                    - cell "Membro" [ref=f1e318]
                    - cell "—" [ref=f1e319]
                    - cell "Ativo" [ref=f1e320]
                    - cell "—" [ref=f1e323]
                    - cell "Igreja de Vila Constância" [ref=f1e324]
                    - cell [ref=f1e325]:
                      - button "Abrir ações de Gabriel Santana Pires" [ref=f1e326]:
                        - generic [ref=f1e327]: 
                  - row [ref=f1e328] [cursor=pointer]:
                    - cell "IR Igor Nascimento Rios P-0029" [ref=f1e329]:
                      - generic [ref=f1e330]:
                        - generic [ref=f1e331]: IR
                        - generic [ref=f1e332]:
                          - button "Igor Nascimento Rios" [ref=f1e333]
                          - generic [ref=f1e334]: P-0029
                    - cell "Membro" [ref=f1e335]
                    - cell "—" [ref=f1e336]
                    - cell "Ativo" [ref=f1e337]
                    - cell "—" [ref=f1e340]
                    - cell "Igreja de Vila Constância" [ref=f1e341]
                    - cell [ref=f1e342]:
                      - button "Abrir ações de Igor Nascimento Rios" [ref=f1e343]:
                        - generic [ref=f1e344]: 
                  - row [ref=f1e345] [cursor=pointer]:
                    - cell "JC Jéssica Ribeiro Coutinho P-0024" [ref=f1e346]:
                      - generic [ref=f1e347]:
                        - generic [ref=f1e348]: JC
                        - generic [ref=f1e349]:
                          - button "Jéssica Ribeiro Coutinho" [ref=f1e350]
                          - generic [ref=f1e351]: P-0024
                    - cell "Membro" [ref=f1e352]
                    - cell "—" [ref=f1e353]
                    - cell "Ativo" [ref=f1e354]
                    - cell "—" [ref=f1e357]
                    - cell "Igreja de Vila Constância" [ref=f1e358]
                    - cell [ref=f1e359]:
                      - button "Abrir ações de Jéssica Ribeiro Coutinho" [ref=f1e360]:
                        - generic [ref=f1e361]: 
                  - row [ref=f1e362] [cursor=pointer]:
                    - cell "JS João Pedro Santos P-0002" [ref=f1e363]:
                      - generic [ref=f1e364]:
                        - generic [ref=f1e365]: JS
                        - generic [ref=f1e366]:
                          - button "João Pedro Santos" [ref=f1e367]
                          - generic [ref=f1e368]: P-0002
                    - cell "Membro" [ref=f1e369]
                    - cell "Tesoureiro" [ref=f1e370]
                    - cell "Em revisão" [ref=f1e371]
                    - cell "1 pendência" [ref=f1e374]:
                      - generic "Data de nascimento não informada" [ref=f1e375]: 1 pendência
                    - cell "Igreja de Vila Constância" [ref=f1e376]
                    - cell [ref=f1e377]:
                      - button "Abrir ações de João Pedro Santos" [ref=f1e378]:
                        - generic [ref=f1e379]: 
                  - row [ref=f1e380] [cursor=pointer]:
                    - cell "LR Larissa Monteiro Rezende P-0020" [ref=f1e381]:
                      - generic [ref=f1e382]:
                        - generic [ref=f1e383]: LR
                        - generic [ref=f1e384]:
                          - button "Larissa Monteiro Rezende" [ref=f1e385]
                          - generic [ref=f1e386]: P-0020
                    - cell "Congregado" [ref=f1e387]
                    - cell "—" [ref=f1e388]
                    - cell "Ativo" [ref=f1e389]
                    - cell "—" [ref=f1e392]
                    - cell "Igreja de Vila Constância" [ref=f1e393]
                    - cell [ref=f1e394]:
                      - button "Abrir ações de Larissa Monteiro Rezende" [ref=f1e395]:
                        - generic [ref=f1e396]: 
                  - row [ref=f1e397] [cursor=pointer]:
                    - cell "LC Luiza Fernandes Costa P-0005" [ref=f1e398]:
                      - generic [ref=f1e399]:
                        - generic [ref=f1e400]: LC
                        - generic [ref=f1e401]:
                          - button "Luiza Fernandes Costa" [ref=f1e402]
                          - generic [ref=f1e403]: P-0005
                    - cell "Membro" [ref=f1e404]
                    - cell "—" [ref=f1e405]
                    - cell "Afastado" [ref=f1e406]
                    - cell "1 pendência" [ref=f1e409]:
                      - generic "Data de nascimento não informada" [ref=f1e410]: 1 pendência
                    - cell "Igreja Monte Horebe" [ref=f1e411]
                    - cell [ref=f1e412]:
                      - button "Abrir ações de Luiza Fernandes Costa" [ref=f1e413]:
                        - generic [ref=f1e414]: 
                  - row [ref=f1e415] [cursor=pointer]:
                    - cell "MT Marcos Vinícius Teles P-0010" [ref=f1e416]:
                      - generic [ref=f1e417]:
                        - generic [ref=f1e418]: MT
                        - generic [ref=f1e419]:
                          - button "Marcos Vinícius Teles" [ref=f1e420]
                          - generic [ref=f1e421]: P-0010
                    - cell "Candidato a batismo" [ref=f1e422]
                    - cell "—" [ref=f1e423]
                    - cell "Ativo" [ref=f1e424]
                    - cell "—" [ref=f1e427]
                    - cell "Igreja de Vila Constância" [ref=f1e428]
                    - cell [ref=f1e429]:
                      - button "Abrir ações de Marcos Vinícius Teles" [ref=f1e430]:
                        - generic [ref=f1e431]: 
                  - row [ref=f1e432] [cursor=pointer]:
                    - cell "MR Maria Fernanda Ribeiro P-0001" [ref=f1e433]:
                      - generic [ref=f1e434]:
                        - generic [ref=f1e435]: MR
                        - generic [ref=f1e436]:
                          - button "Maria Fernanda Ribeiro" [ref=f1e437]
                          - generic [ref=f1e438]: P-0001
                    - cell "Membro" [ref=f1e439]
                    - cell "—" [ref=f1e440]
                    - cell "Ativo" [ref=f1e441]
                    - cell "—" [ref=f1e444]
                    - cell "Igreja de Vila Constância" [ref=f1e445]
                    - cell [ref=f1e446]:
                      - button "Abrir ações de Maria Fernanda Ribeiro" [ref=f1e447]:
                        - generic [ref=f1e448]: 
                  - row [ref=f1e449] [cursor=pointer]:
                    - cell "MR Maria Fernanda Ribeiro P-0011" [ref=f1e450]:
                      - generic [ref=f1e451]:
                        - generic [ref=f1e452]: MR
                        - generic [ref=f1e453]:
                          - button "Maria Fernanda Ribeiro" [ref=f1e454]
                          - generic [ref=f1e455]: P-0011
                    - cell "Membro" [ref=f1e456]
                    - cell "—" [ref=f1e457]
                    - cell "Ativo" [ref=f1e458]
                    - cell "—" [ref=f1e461]
                    - cell "Igreja Monte Horebe" [ref=f1e462]
                    - cell [ref=f1e463]:
                      - button "Abrir ações de Maria Fernanda Ribeiro" [ref=f1e464]:
                        - generic [ref=f1e465]: 
                  - row [ref=f1e466] [cursor=pointer]:
                    - cell "MC Marta Silveira Campos P-0030" [ref=f1e467]:
                      - generic [ref=f1e468]:
                        - generic [ref=f1e469]: MC
                        - generic [ref=f1e470]:
                          - button "Marta Silveira Campos" [ref=f1e471]
                          - generic [ref=f1e472]: P-0030
                    - cell "Membro" [ref=f1e473]
                    - cell "—" [ref=f1e474]
                    - cell "Ativo" [ref=f1e475]
                    - cell "—" [ref=f1e478]
                    - cell "Igreja Monte Horebe" [ref=f1e479]
                    - cell [ref=f1e480]:
                      - button "Abrir ações de Marta Silveira Campos" [ref=f1e481]:
                        - generic [ref=f1e482]: 
                  - row [ref=f1e483] [cursor=pointer]:
                    - cell "NC Natália Regina Cury P-0033" [ref=f1e484]:
                      - generic [ref=f1e485]:
                        - generic [ref=f1e486]: NC
                        - generic [ref=f1e487]:
                          - button "Natália Regina Cury" [ref=f1e488]
                          - generic [ref=f1e489]: P-0033
                    - cell "Membro" [ref=f1e490]
                    - cell "—" [ref=f1e491]
                    - cell "Ativo" [ref=f1e492]
                    - cell "—" [ref=f1e495]
                    - cell "Sede Setorial Cidade Ademar" [ref=f1e496]
                    - cell [ref=f1e497]:
                      - button "Abrir ações de Natália Regina Cury" [ref=f1e498]:
                        - generic [ref=f1e499]: 
                  - row [ref=f1e500] [cursor=pointer]:
                    - cell "PF Patrícia Gomes Farias P-0025" [ref=f1e501]:
                      - generic [ref=f1e502]:
                        - generic [ref=f1e503]: PF
                        - generic [ref=f1e504]:
                          - button "Patrícia Gomes Farias" [ref=f1e505]
                          - generic [ref=f1e506]: P-0025
                    - cell "Membro" [ref=f1e507]
                    - cell "—" [ref=f1e508]
                    - cell "Ativo" [ref=f1e509]
                    - cell "—" [ref=f1e512]
                    - cell "Igreja de Vila Constância" [ref=f1e513]
                    - cell [ref=f1e514]:
                      - button "Abrir ações de Patrícia Gomes Farias" [ref=f1e515]:
                        - generic [ref=f1e516]: 
                  - row [ref=f1e517] [cursor=pointer]:
                    - cell "PL Pedro Henrique Lima P-0004" [ref=f1e518]:
                      - generic [ref=f1e519]:
                        - generic [ref=f1e520]: PL
                        - generic [ref=f1e521]:
                          - button "Pedro Henrique Lima" [ref=f1e522]
                          - generic [ref=f1e523]: P-0004
                    - cell "Membro" [ref=f1e524]
                    - cell "Professor" [ref=f1e525]
                    - cell "Ativo" [ref=f1e526]
                    - cell "1 pendência" [ref=f1e529]:
                      - generic "Data de nascimento não informada" [ref=f1e530]: 1 pendência
                    - cell "Igreja Monte Horebe" [ref=f1e531]
                    - cell [ref=f1e532]:
                      - button "Abrir ações de Pedro Henrique Lima" [ref=f1e533]:
                        - generic [ref=f1e534]: 
                  - row [ref=f1e535] [cursor=pointer]:
                    - cell "PV Priscila Nunes Valério P-0018" [ref=f1e536]:
                      - generic [ref=f1e537]:
                        - generic [ref=f1e538]: PV
                        - generic [ref=f1e539]:
                          - button "Priscila Nunes Valério" [ref=f1e540]
                          - generic [ref=f1e541]: P-0018
                    - cell "Membro" [ref=f1e542]
                    - cell "—" [ref=f1e543]
                    - cell "Ativo" [ref=f1e544]
                    - cell "—" [ref=f1e547]
                    - cell "Igreja de Vila Constância" [ref=f1e548]
                    - cell [ref=f1e549]:
                      - button "Abrir ações de Priscila Nunes Valério" [ref=f1e550]:
                        - generic [ref=f1e551]: 
                  - row [ref=f1e552] [cursor=pointer]:
                    - cell "RA Rafael Costa Almeida P-0017" [ref=f1e553]:
                      - generic [ref=f1e554]:
                        - generic [ref=f1e555]: RA
                        - generic [ref=f1e556]:
                          - button "Rafael Costa Almeida" [ref=f1e557]
                          - generic [ref=f1e558]: P-0017
                    - cell "Membro" [ref=f1e559]
                    - cell "Auxiliar" [ref=f1e560]
                    - cell "Ativo" [ref=f1e561]
                    - cell "—" [ref=f1e564]
                    - cell "Igreja de Vila Constância" [ref=f1e565]
                    - cell [ref=f1e566]:
                      - button "Abrir ações de Rafael Costa Almeida" [ref=f1e567]:
                        - generic [ref=f1e568]: 
                  - row [ref=f1e569] [cursor=pointer]:
                    - cell "RP Raquel Domingues Pinto P-0022" [ref=f1e570]:
                      - generic [ref=f1e571]:
                        - generic [ref=f1e572]: RP
                        - generic [ref=f1e573]:
                          - button "Raquel Domingues Pinto" [ref=f1e574]
                          - generic [ref=f1e575]: P-0022
                    - cell "Membro" [ref=f1e576]
                    - cell "—" [ref=f1e577]
                    - cell "Ativo" [ref=f1e578]
                    - cell "—" [ref=f1e581]
                    - cell "Igreja de Vila Constância" [ref=f1e582]
                    - cell [ref=f1e583]:
                      - button "Abrir ações de Raquel Domingues Pinto" [ref=f1e584]:
                        - generic [ref=f1e585]: 
                  - row [ref=f1e586] [cursor=pointer]:
                    - cell "RL Renata Souza Leitão P-0026" [ref=f1e587]:
                      - generic [ref=f1e588]:
                        - generic [ref=f1e589]: RL
                        - generic [ref=f1e590]:
                          - button "Renata Souza Leitão" [ref=f1e591]
                          - generic [ref=f1e592]: P-0026
                    - cell "Congregado" [ref=f1e593]
                    - cell "—" [ref=f1e594]
                    - cell "Ativo" [ref=f1e595]
                    - cell "—" [ref=f1e598]
                    - cell "Igreja de Vila Constância" [ref=f1e599]
                    - cell [ref=f1e600]:
                      - button "Abrir ações de Renata Souza Leitão" [ref=f1e601]:
                        - generic [ref=f1e602]: 
                  - row [ref=f1e603] [cursor=pointer]:
                    - cell "RN Rute Almeida Nogueira P-0007" [ref=f1e604]:
                      - generic [ref=f1e605]:
                        - generic [ref=f1e606]: RN
                        - generic [ref=f1e607]:
                          - button "Rute Almeida Nogueira" [ref=f1e608]
                          - generic [ref=f1e609]: P-0007
                    - cell "Congregado" [ref=f1e610]
                    - cell "—" [ref=f1e611]
                    - cell "Ativo" [ref=f1e612]
                    - cell "1 pendência" [ref=f1e615]:
                      - generic "Data de nascimento não informada" [ref=f1e616]: 1 pendência
                    - cell "Igreja Betel" [ref=f1e617]
                    - cell [ref=f1e618]:
                      - button "Abrir ações de Rute Almeida Nogueira" [ref=f1e619]:
                        - generic [ref=f1e620]: 
                  - row [ref=f1e621] [cursor=pointer]:
                    - cell "SR Samuel Costa Reis P-0035" [ref=f1e622]:
                      - generic [ref=f1e623]:
                        - generic [ref=f1e624]: SR
                        - generic [ref=f1e625]:
                          - button "Samuel Costa Reis" [ref=f1e626]
                          - generic [ref=f1e627]: P-0035
                    - cell "Membro" [ref=f1e628]
                    - cell "—" [ref=f1e629]
                    - cell "Ativo" [ref=f1e630]
                    - cell "—" [ref=f1e633]
                    - cell "Igreja de Vila Constância" [ref=f1e634]
                    - cell [ref=f1e635]:
                      - button "Abrir ações de Samuel Costa Reis" [ref=f1e636]:
                        - generic [ref=f1e637]: 
                  - row [ref=f1e638] [cursor=pointer]:
                    - cell "SD Solange Aparecida Diniz P-0016" [ref=f1e639]:
                      - generic [ref=f1e640]:
                        - generic [ref=f1e641]: SD
                        - generic [ref=f1e642]:
                          - button "Solange Aparecida Diniz" [ref=f1e643]
                          - generic [ref=f1e644]: P-0016
                    - cell "Membro" [ref=f1e645]
                    - cell "Secretária" [ref=f1e646]
                    - cell "Ativo" [ref=f1e647]
                    - cell "1 pendência" [ref=f1e650]:
                      - generic "Data de nascimento não informada" [ref=f1e651]: 1 pendência
                    - cell "Igreja Betel" [ref=f1e652]
                    - cell [ref=f1e653]:
                      - button "Abrir ações de Solange Aparecida Diniz" [ref=f1e654]:
                        - generic [ref=f1e655]: 
                  - row [ref=f1e656] [cursor=pointer]:
                    - cell "SB Sônia Regina Batista P-0014" [ref=f1e657]:
                      - generic [ref=f1e658]:
                        - generic [ref=f1e659]: SB
                        - generic [ref=f1e660]:
                          - button "Sônia Regina Batista" [ref=f1e661]
                          - generic [ref=f1e662]: P-0014
                    - cell "Membro" [ref=f1e663]
                    - cell "Secretária" [ref=f1e664]
                    - cell "Ativo" [ref=f1e665]
                    - cell "—" [ref=f1e668]
                    - cell "Igreja de Vila Constância" [ref=f1e669]
                    - cell [ref=f1e670]:
                      - button "Abrir ações de Sônia Regina Batista" [ref=f1e671]:
                        - generic [ref=f1e672]: 
                  - row [ref=f1e673] [cursor=pointer]:
                    - cell "TF Tiago Henrique Ferreira P-0008" [ref=f1e674]:
                      - generic [ref=f1e675]:
                        - generic [ref=f1e676]: TF
                        - generic [ref=f1e677]:
                          - button "Tiago Henrique Ferreira" [ref=f1e678]
                          - generic [ref=f1e679]: P-0008
                    - cell "Membro" [ref=f1e680]
                    - cell "Líder de grupo" [ref=f1e681]
                    - cell "Ativo" [ref=f1e682]
                    - cell "1 pendência" [ref=f1e685]:
                      - generic "Data de nascimento não informada" [ref=f1e686]: 1 pendência
                    - cell "Igreja Betel" [ref=f1e687]
                    - cell [ref=f1e688]:
                      - button "Abrir ações de Tiago Henrique Ferreira" [ref=f1e689]:
                        - generic [ref=f1e690]: 
                  - row [ref=f1e691] [cursor=pointer]:
                    - cell "VP Vitor Hugo Almeida Prado P-0027" [ref=f1e692]:
                      - generic [ref=f1e693]:
                        - generic [ref=f1e694]: VP
                        - generic [ref=f1e695]:
                          - button "Vitor Hugo Almeida Prado" [ref=f1e696]
                          - generic [ref=f1e697]: P-0027
                    - cell "Membro" [ref=f1e698]
                    - cell "—" [ref=f1e699]
                    - cell "Ativo" [ref=f1e700]
                    - cell "—" [ref=f1e703]
                    - cell "Igreja de Vila Constância" [ref=f1e704]
                    - cell [ref=f1e705]:
                      - button "Abrir ações de Vitor Hugo Almeida Prado" [ref=f1e706]:
                        - generic [ref=f1e707]: 
    - generic:
      - generic "Notificações"
    - button "Abrir contexto de demonstração" [ref=f1e708] [cursor=pointer]:
      - generic [ref=f1e710]: Contexto
  - dialog "Ficha da pessoa" [ref=f1e712]
  - dialog "Nova solicitação" [ref=f1e718]:
    - generic [ref=f1e720]:
      - generic [ref=f1e721]: Nova solicitação
      - button "Fechar Nova solicitação" [ref=f1e724] [cursor=pointer]
    - generic [ref=f1e728]:
      - paragraph [ref=f1e729]:
        - strong [ref=f1e730]: Pedro Henrique Lima
        - text: · Igreja Monte HorebeA solicitação entra como pendente e fica visível para secretaria setorial e pastor/dirigente autorizado.
      - generic [ref=f1e731]:
        - generic [ref=f1e732]: Tipo de trâmite
        - generic [ref=f1e733] [cursor=pointer]:
          - combobox "Carta de transferência" [ref=f1e734]
          - button "dropdown trigger" [ref=f1e735]
      - generic [ref=f1e738]:
        - generic [ref=f1e739]: Unidade de destino
        - generic [ref=f1e740] [cursor=pointer]:
          - combobox "Selecione a igreja de destino…" [ref=f1e741]
          - button "dropdown trigger" [ref=f1e742]
      - generic [ref=f1e745]:
        - generic [ref=f1e746]: Detalhe ou justificativa
        - textbox "Detalhe ou justificativa" [ref=f1e747]
      - paragraph [ref=f1e748]:
        - text: Tipos documentais emitem documento somente após aprovação autorizada. Cartas de transferência/mudança passam por
        - strong [ref=f1e749]: aprovação da origem
        - text: e depois
        - strong [ref=f1e750]: aceite do destino
        - text: ; o vínculo só muda na segunda etapa.
    - generic [ref=f1e752]:
      - button "Cancelar" [ref=f1e755] [cursor=pointer]
      - button "Abrir solicitação" [disabled] [ref=f1e760]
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
> 43  |     await page.locator('#request-type').selectOption('Carta de mudança');
      |                                         ^ Error: locator.selectOption: Error: Element is not a <select> element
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