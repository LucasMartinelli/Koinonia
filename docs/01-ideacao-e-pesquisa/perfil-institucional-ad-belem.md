# Perfil da Assembleia de Deus — Ministério do Belém

> **Camada:** ideação e pesquisa · **Tipo:** contexto institucional · **Status:** consolidado para validação
>
> Documento de contexto para o projeto Koinonia, nome interno do SaaS white-label cuja primeira instância é destinada à AD Belém. Outros ministérios das Assembleias de Deus podem se tornar instâncias independentes no futuro; este documento, porém, descreve evidências específicas do Belém e não deve ser generalizado.
>
> Base: pesquisa apresentada na conversa em dezembro de 2026. Esta consolidação preserva as datas e limitações das fontes; não representa um censo institucional nem um regimento aprovado pela igreja.

## 1. Objetivo e leitura principal

Compreender a identidade, a organização e a rotina do Ministério do Belém para orientar um sistema útil a pastores, secretarias, tesourarias, líderes e membros.

O problema de produto é coordenar uma rede extensa sem impor à igreja local processos incompatíveis com sua realidade. O impacto esperado é reduzir retrabalho administrativo e melhorar a organização das atividades. A validação inicial tem esforço moderado: exige observar um setor, igrejas de portes diferentes e ao menos um campo.

**Conclusão da pesquisa:** há uma identidade ministerial forte e atividades recorrentes compartilhadas, mas existem diferenças importantes entre igrejas, setores, campos e coordenações de departamentos. A plataforma deve preservar essas diferenças dentro de regras claras de governança.

### Como interpretar este documento

- **Evidência institucional:** informação publicada pela sede, convenção ou unidade local; confirma o que foi divulgado, não necessariamente um cadastro auditado.
- **Contexto acadêmico:** interpretação histórica e social, com os limites do período estudado.
- **Inferência de produto:** conclusão nossa a partir da pesquisa; precisa ser testada.
- **Lacuna:** informação que não foi encontrada de forma pública, recente e representativa.

O recorte é o **Ministério do Belém sediado em São Paulo**. Não se devem misturar automaticamente seus dados com os de todas as Assembleias de Deus brasileiras, da igreja de Belém do Pará ou de outros ministérios. Essa separação também orienta a arquitetura: regras confirmadas aqui pertencem ao pacote de adaptação da AD Belém até que se prove que fazem parte do núcleo comum.

## 2. Porte: igrejas, setores, campos e pessoas

| Indicador divulgado | Data e abrangência | Fonte | Limitação |
|---|---|---|---|
| **2.500 igrejas** | Outubro de 2024; capital e Grande São Paulo | [S1](#s1) | Não é o total nacional do ministério |
| **94 setores** | Maio de 2024; região metropolitana | [S2](#s2) | Retrato da estrutura mencionada naquela campanha |
| **173 campos** | Maio de 2024; interior | [S2](#s2) | Não informa a quantidade de igrejas de cada campo |
| **Mais de 500 mil membros e congregados** | Outubro de 2017; Grande São Paulo | [S3](#s3) | Dado histórico; reúne categorias diferentes |
| **Mais de 500 mil membros**, na terminologia de uma moção | Setembro de 2022, capital e Grande São Paulo | [Câmara de Vargem Grande Paulista, moção 61, pp. 2–3](https://vargemgrandepaulista.siscam.com.br/arquivo?Id=36165#page=2) | Homenagem pública. Não informa se a palavra “membros” inclui congregados, nem como o total foi obtido. |
| **2.146 igrejas** | Setembro de 2025, região metropolitana | [Abertura da Escola Bíblica de Obreiros](https://ad.org.br/comecou-a-79a-ebo-em-sao-paulo/) | Quantidade citada pelo presidente ao descrever a rede paulista. |
| **96 setores metropolitanos** e **mais de 180 campos da CONFRADESP** no interior | Outubro de 2025, cerimônias de consagração | [Relato da sede](https://ad.org.br/escola-biblica-no-belem-prossegue/) | Os campos foram identificados pela filiação à convenção. A fonte descreve a procedência dos ministros. |
| **2.037 igrejas** e **97 setores** | Outubro de 2025, balanço dos três batismos do ano na Grande São Paulo | [Balanço da sede](https://ad.org.br/ministerio-do-belem-realiza-ultimo-batismo-em-2025/) | O texto distribui as igrejas entre a capital (945) e outras 36 cidades (1.092). O número de setores consta do subtítulo. |
| **Mais de 6 mil membros**, **40 igrejas**, **20 imóveis próprios** | Outubro de 2025, campo de Rio Claro (SP) | [Jornal AD Belém, p. 10](https://ad.org.br/wp-content/uploads/2025/10/JORNAL_AD_BELEM_OUTUBRO-2025.pdf#page=10) | O campo informa separadamente pessoas, igrejas e imóveis próprios. A situação dos demais imóveis fica em aberto. |
| **70 igrejas no Setor 05 — Osasco** | Abril de 2026 | [S4](#s4) | Exemplo local, sem representar o tamanho médio de um setor |

As duas publicações de outubro de 2025 citam **96 e 97 setores**. A sede também divulgou **2.500 igrejas** em uma homenagem em 2024, **2.146 igrejas** na escola de obreiros em 2025 e **2.037** no balanço batismal. Sem o cadastro de referência de cada publicação, a diferença não permite calcular crescimento, fechamento de igrejas ou cobertura de um novo sistema. No balanço é possível medir uma distribuição específica: **46,4%** das 2.037 igrejas estavam na capital e **53,6%** nas demais cidades. [Homenagem de 2024](https://ad.org.br/ad-belem-celebra-90-anos-de-vida-do-pr-jose-wellington-bezerra-da-costa/) · [Balanço de 2025](https://ad.org.br/ministerio-do-belem-realiza-ultimo-batismo-em-2025/)

O total atual de **membros ativos** e a distribuição de **todas as igrejas do Ministério do Belém por UF** permanecem em aberto. Para responder, a Secretaria Geral e os campos precisam informar, na mesma data, quais unidades estão ativas, qual é o vínculo de cada uma, onde entram as sedes e quantas pessoas cada unidade registra como membros e como congregados. Para as **Assembleias de Deus em conjunto**, a pesquisa nacional traz números de residentes por UF e explica a cobertura das contagens de estabelecimentos e igrejas. [Assembleias de Deus no Brasil](operacao-ad-belem/assembleias-no-brasil.md)

A biografia institucional do presidente também menciona **8,3 mil igrejas e 2 milhões de fiéis**, associados à CONFRADESP, em uma narrativa com referências históricas. Esses números não devem ser tratados como dimensionamento atual do mercado do SaaS. [S5](#s5)

### Regras para usar esses números

1. Não somar dados de períodos ou abrangências diferentes.
2. Não equiparar membros, congregados, frequentadores e participantes de eventos.
3. Não converter a quantidade de setores ou campos em quantidade de igrejas sem um cadastro das unidades.
4. Não assumir que todos os integrantes de uma convenção estejam sob uma única administração operacional.
5. Não interpretar o maior número de identificação de um setor como a quantidade de setores ativos.
6. Não projetar assinaturas ou receita diretamente a partir do total histórico de fiéis.

Para o negócio, precisamos distinguir **imóveis físicos, unidades administrativas, entidades jurídicas, contratantes, membros cadastrados e usuários ativos**.

## 3. História e continuidade institucional

**A Assembleia de Deus Ministério do Belém, em São Paulo, completou 99 anos em 15 de novembro de 2026.** A igreja conta sua história desde **15 de novembro de 1927**, quando os missionários suecos **Daniel e Sara Berg** chegaram à capital. Alugaram uma casa na **Vila Carrão**, onde cantavam e oravam de portas abertas. Segundo a memória da CONFRADESP, o primeiro culto teria acontecido no próprio dia da chegada. Com o tempo, vizinhos passaram a participar e as famílias abriram outras casas para as reuniões. [CONFRADESP, edição dos 90 anos, p. 15 impressa](https://confradesp.com.br/wp-content/uploads/2019/01/Confradesp-em-Revista-N%C2%BA.-02-Out.-2017.pdf#page=14)

O nome **Ministério do Belém** se firmou quando a sede passou para a região do **Belém, na zona leste da capital paulista**. A história nacional das Assembleias de Deus tem outro marco: em **18 de junho de 1911**, Daniel Berg e Gunnar Vingren fundaram a igreja em **Belém do Pará**. A denominação brasileira completou **115 anos em 2026**. Entre os dois marcos, houve trabalho pioneiro no litoral paulista. Em Santos, famílias vindas de Pernambuco já se reuniam em 1923 e a família Berg passou a atuar ali em 1924. [História do nome, pesquisa da Unesp](https://repositorio.unesp.br/server/api/core/bitstreams/e46581bd-a24a-4921-b194-0130f979137f/content#page=187) · [Origem nacional, registro do Senado](https://www25.senado.leg.br/web/atividade/notas-taquigraficas/-/notas/s/25925) · [Antecedentes em Santos, CONFRADESP, p. 14 impressa](https://confradesp.com.br/wp-content/uploads/2019/01/Confradesp-em-Revista-N%C2%BA.-02-Out.-2017.pdf#page=13)

### Da casa na Vila Carrão à Sede do Ministério no Belenzinho

| Marco | O que aconteceu |
|---|---|
| **1927–1928** | A igreja cresceu além das reuniões nas casas. A CONFRADESP identifica o salão alugado na **Avenida Celso Garcia, 1.209**, como a primeira sede e registra em **4 de março de 1928** o batismo das três primeiras pessoas convertidas na capital. [CONFRADESP, p. 15 impressa](https://confradesp.com.br/wp-content/uploads/2019/01/Confradesp-em-Revista-N%C2%BA.-02-Out.-2017.pdf#page=14) |
| **30 de abril de 1930** | Foi inaugurado na **Rua Vilela, 59, no Tatuapé**, o edifício identificado na legenda de uma foto histórica como o primeiro edifício próprio construído pela igreja na capital. A memória institucional também registra sedes nas ruas Chavantes, no Brás, e Cruz Branca. [Fotografia e histórico da CONFRADESP, pp. 15–16 impressas](https://confradesp.com.br/wp-content/uploads/2019/01/Confradesp-em-Revista-N%C2%BA.-02-Out.-2017.pdf#page=14) |
| **Década de 1940** | A sede se estabeleceu na **Alcântara Machado, 616**, durante o pastorado de Bruno Skolimowski. A pesquisa de Maxwell Fajardo situa a mudança em **1941**. O Projeto Acolher da AD Belém data a construção de **1942**. As fontes convergem sobre o local associado ao nome do ministério. [Fajardo, Unesp](https://repositorio.unesp.br/server/api/core/bitstreams/e46581bd-a24a-4921-b194-0130f979137f/content#page=187) · [Memória do Projeto Acolher](https://projetoacolheradb.com/) |
| **1946–1980** | Na gestão de **Cícero Canuto de Lima**, a igreja expandiu sua rede de igrejas. A sede data de **1946** a origem da Escola Bíblica de Obreiros, que reuniu sua 79ª edição em 2025. Em 1976, as obras do Metrô levaram à desapropriação do edifício da Alcântara Machado. A sede registra nesse ano o lançamento da pedra fundamental do edifício da **Rua Conselheiro Cotegipe, 273**. [História da escola, AD Belém](https://ad.org.br/comecou-a-79a-ebo-em-sao-paulo/) · [Desapropriação, Unesp, nota 244](https://repositorio.unesp.br/server/api/core/bitstreams/e46581bd-a24a-4921-b194-0130f979137f/content#page=187) · [Registro fotográfico da Cotegipe](https://ad.org.br/pastor-jose-wellington-completa-92-anos-nesta-quarta-feira/) |
| **6 de janeiro de 1980** | **José Wellington Bezerra da Costa** sucedeu Cícero na presidência. A CONFRADESP descreve, naquele momento, cerca de **500 igrejas e 70 mil membros**, já organizados em setores. [Biografia publicada pela sede](https://ad.org.br/pastor-presidente/) · [Retrato histórico da rede, CONFRADESP, p. 16 impressa](https://confradesp.com.br/wp-content/uploads/2019/01/Confradesp-em-Revista-N%C2%BA.-02-Out.-2017.pdf#page=15) |
| **15 de novembro de 2023** | No aniversário de **96 anos**, membros, pastores e a Banda do Belém caminharam da antiga sede da Cotegipe até a **Rua Dr. Fomm, 140, Belenzinho**, onde houve o culto de inauguração da atual Sede do Ministério. [Relato da inauguração](https://ad.org.br/ad-ministerio-do-belem-inaugura-novo-templo-em-sp/) |
| **15 de novembro de 2027** | Data anunciada pela sede para a **celebração do centenário**. [Anúncio institucional de 14/10/2026](https://ad.org.br/pastor-jose-wellington-completa-92-anos-nesta-quarta-feira/) |

### Quem presidiu a igreja em São Paulo

A sequência histórica inclui **Daniel Berg** (1927–1930), **Samuel Nyström** (1930–1932), **Samuel Hedlund** (1932–1935), **Simon Lundgren** (1935–1938), **Sylvio Brito** (1938), **Francisco Gonzaga da Silva** (1938–1939), **Bruno Skolimowski** (1939–1946) e **Cícero Canuto de Lima** (1946–1980). **José Wellington Bezerra da Costa**, nono presidente, assumiu em 1980 e completou **46 anos de presidência em 6 de janeiro de 2026**. Nas publicações da sede em 2026, seu filho **José Wellington Costa Junior** aparece como vice-presidente do ministério. [Sucessão pastoral, pesquisa da USP](https://teses.usp.br/teses/disponiveis/8/8131/tde-11032019-113345/publico/2018_ViniciusSaragiottoMagalhaesDoValle_VCorr.pdf#page=68) · [Biografia do presidente](https://ad.org.br/pastor-presidente/) · [Direção identificada pela sede em 2026](https://ad.org.br/culto-de-acao-de-gracas-celebra-92-anos-de-vida-do-pastor-jose-wellington/)

**Inferência de produto:** a continuidade da liderança e a memória institucional tornam o reconhecimento pastoral e a adequação à identidade da igreja elementos importantes da adoção. A autoridade para homologar o sistema, entretanto, precisa ser explicitamente identificada em cada abrangência.

## 4. Presença territorial

O núcleo paulista é o mais claramente documentado nesta pesquisa. Os exemplos abaixo demonstram presença e não constituem ranking de tamanho ou lista completa.

| Região | Exemplos documentados |
|---|---|
| Capital — Leste | Belém, São Miguel Paulista, Guaianases e Itaquera |
| Capital — Norte e Oeste | Santana e Lapa |
| Capital — Sul | Indianópolis e Cidade Ademar |
| Grande São Paulo | Osasco, Barueri, Guarulhos e Caieiras |
| Interior paulista | Jundiaí e Campinas |

Fontes: diretório oficial de setores, sites de unidades e de departamentos. [S8](#s8) [S9](#s9) [S10](#s10) [S12](#s12) [S13](#s13)

### Onde ficam as sedes setoriais publicadas

Em 03/12/2026, as **96 fichas** do diretório da sede indicavam endereços em **36 municípios paulistas**. A capital tinha **54 fichas (56,25%)**. As outras 42 estavam em 35 municípios. Embu das Artes e Santana de Parnaíba tinham três cada. Cotia, Guarulhos e Osasco tinham duas cada. Os outros 30 municípios tinham uma ficha cada. A sede ministerial do Belenzinho já integra a contagem como Setor 1. [Apuração por município e números de setor](operacao-ad-belem/coleta/sedes-por-municipio.csv) · [Diretório da sede](https://ad.org.br/locations/)

Cada endereço localiza a igreja que sedia o setor. As igrejas atendidas podem ficar em outros municípios. O Setor 35, por exemplo, publica o nome **Cajamar** e um endereço em **Santana de Parnaíba**. A estatística usa o município do endereço. Para o Setor 37 usamos o nome **Itapevi** da ficha e a indicação Jardim Nova Itapevi, pois o endereço omite o campo de município. O diretório inclui também endereços em Atibaia e Igaratá. [Ficha de Cajamar](https://ad.org.br/locations/setor-35-cajamar/) · [Ficha de Itapevi](https://ad.org.br/locations/setor-37-itapevi/) · [Índice das fichas](operacao-ad-belem/coleta/setores.csv)

Para entender de onde vêm os participantes, há outra medida. Nos dois primeiros batismos de 2026, a sede registrou **3.048 batizados**, dos quais **1.628 da capital** e **1.420 das demais cidades**. Guarulhos contribuiu com 240 e Osasco com 144. Esses números medem entradas por batismo no período. A permanência no rol, as transferências e as demais formas de ingresso exigem registros próprios. [Segundo batismo de 2026](https://ad.org.br/ministerio-do-belem-realiza-segundo-batismo-em-2026/)

### Vínculos documentados fora do estado

Em Minas Gerais, a Câmara de Poços de Caldas registrou em 2017 os 60 anos da AD Ministério do Belém na cidade. Em Mato Grosso do Sul, a Lei estadual 123/1980 identificava expressamente a filiação da igreja de Campo Grande ao ministério paulista. A própria compilação legislativa registra a revogação da lei em 1987. São evidências históricas. A CONFRADEMS identifica lideranças em Três Lagoas, Dourados e Naviraí e seu site cita atividade em uma igreja do Ministério do Belém em Nova Andradina. Nos Estados Unidos, a AD Belém mantém uma estrutura sediada na Flórida. [Câmara de Poços de Caldas, 32ª sessão de 2017](https://siave.pocosdecaldas.mg.leg.br/Sessoes/Sessao/617) · [Assembleia Legislativa de MS, p. 984](https://al.ms.gov.br/upload/Consolidacoes/Utilidade_Publica-Consolidado.pdf#page=984) · [S14](#s14) · [S15](#s15) · [S16](#s16)

**Limite da pesquisa:** não foi produzido um mapa nacional completo de unidades, membros ou vínculos jurídicos. A expansão além de São Paulo exigirá identificar quem administra cada conjunto de igrejas, quais convenções estão envolvidas e quem pode contratar e autorizar o compartilhamento de dados.

## 5. Organização: igreja, setor, campo, ministério e convenção

### 5.1 Estruturas que precisam ser distinguidas

| Estrutura | Papel observado | Cuidado de interpretação |
|---|---|---|
| Igreja local | Igreja com dirigente, obreiros e atividades próprias | Porte e recursos variam |
| Sede Setorial | Igreja que também coordena várias igrejas | É simultaneamente igreja local e unidade de coordenação |
| Sede do Ministério | Presidência, direção geral e atividades ministeriais | Não presumir acesso irrestrito a qualquer informação pessoal |
| Campo | Conjunto de igrejas com pastor-presidente e maior autonomia administrativa | Não tratar como simples sinônimo de setor |
| Coordenação de departamento | Liderança de mulheres, jovens, adolescentes e outras áreas | Pode abranger igrejas, setores ou polos internos |
| Convenção | Organização de ministros e vínculos institucionais | Não equivale automaticamente à administração das igrejas |

A publicação institucional de 2017 descreve setores na Grande São Paulo e campos no interior. O estudo de Fajardo distingue a autonomia dos campos. O estatuto publicado da CONFRADESP estabelece finalidades convencionais e reconhece liberdade de atuação das igrejas. São referências para compreender a estrutura, não substitutos dos documentos atuais de cada unidade. [S3](#s3) [S11](#s11) [S17](#s17)

### 5.2 “Regional” não é um nível universal

Foram encontrados dois usos diferentes:

- **Acima de vários setores:** a regional central da UMADEB reunia 23 setores, segundo publicação de junho de 2024. [S18](#s18)
- **Dentro de um setor:** o CREIO de Guarulhos organiza quatro polos regionais, além de liderança geral, secretaria, tesouraria e departamentos. [S9](#s9)

**Inferência de produto:** a hierarquia administrativa das igrejas e a coordenação dos departamentos devem ser representadas separadamente, com vínculos entre elas. Uma estrutura rígida de três níveis pode atender parte do piloto, mas não deve ser considerada universal.

Também é necessário preservar o histórico de mudanças de dirigentes e vínculos. A transição pastoral de Osasco, em 2026, é um exemplo público de alteração formal de responsabilidade. [S4](#s4)

## 6. Doutrina e identidade religiosa

O credo oficial caracteriza uma identidade pentecostal, com posições conservadoras explicitadas. Entre os pontos publicados estão:

- Inspiração divina e autoridade da Bíblia.
- Trindade e divindade de Jesus Cristo.
- Salvação pela graça, mediante a fé em Cristo.
- Batismo em águas por imersão.
- Batismo no Espírito Santo, com a evidência do falar em outras línguas.
- Atualidade dos dons espirituais.
- Santificação e vida cristã.
- Arrebatamento antes da Grande Tribulação e posterior reinado milenar de Cristo.
- Juízo final e vida eterna.
- Casamento entendido como união entre homem e mulher.

Fonte: credo publicado pela sede. [S19](#s19)

### Consequências para conteúdo e confiança

**Recomendações de produto:** materiais de ensino, acervo teológico e ferramentas de preparação de sermões devem ter autoria, referências e critérios de curadoria reconhecidos pela liderança. Um catálogo de pregadores precisa identificar quem homologou o cadastro e em qual abrangência essa aprovação vale.

Não foi encontrada base suficiente para afirmar aplicação uniforme de regras específicas de vestuário, aparência ou participação em atividades em todas as unidades. Essas práticas precisam ser levantadas localmente. Também não se deve deduzir a opinião individual de cada membro a partir do credo institucional.

## 7. Departamentos, grupos e frentes de trabalho

O quadro combina exemplos da sede, de setores e de campos. Nem toda igreja possui todas as estruturas ou utiliza as mesmas siglas.

| Área | Atividades observadas | Referências |
|---|---|---|
| Círculo de Oração / UFADEB | Oração, conjuntos, encontros e congressos femininos | [S20](#s20), [S23](#s23) |
| Mocidade / UMADEB | Cultos, conjuntos, ensaios, pré-encontros, congressos e caravanas | [S18](#s18), [S21](#s21) |
| Adolescentes / CREIO | Formação, cultos, música, eventos e atividades próprias | [S9](#s9) |
| Infantil / Belém Kids | Cultos infantis, atividades bíblicas e EBF | [S10](#s10) |
| Varões / UVADEB | Conjuntos, cultos e encontros masculinos | [S7](#s7), [S10](#s10) |
| Escola Bíblica Dominical — EBD | Ensino regular e preparação de professores | [S12](#s12), [S23](#s23) |
| Música | Corais, bandas, orquestras e formação musical | [S6](#s6), [S12](#s12) |
| Missões e evangelismo | Conferências, cultos missionários e ações evangelísticas | [S12](#s12) |
| Casais e famílias | Encontros e atividades específicas | [S10](#s10) |
| Obreiros e ensino teológico | Reuniões, escolas bíblicas e preparação ministerial | [S12](#s12), [S22](#s22) |

### Distinções importantes

- **Departamento:** estrutura de organização de uma área ou público.
- **Conjunto:** formação musical que pode estar vinculada a um departamento.
- **Turma da EBD:** agrupamento de ensino, que pode compartilhar participantes com outros grupos.
- **Equipe de serviço:** organização operacional, como comunicação, recepção ou apoio a um evento.

Essas distinções são uma proposta de modelagem, sujeita ao vocabulário adotado pela igreja. A mesma pessoa pode ter múltiplos vínculos.

O CREIO de Guarulhos, por exemplo, descreve frentes de música, eventos, teatro e criação. Isso evidencia atuação além do conjunto musical. [S9](#s9)

## 8. Frequência de cultos e rotina semanal

### 8.1 Exemplo da sede ministerial

| Periodicidade | Atividades publicadas |
|---|---|
| Domingo | EBD pela manhã e culto da família à noite |
| Terça-feira | Oração e doutrina |
| Quarta-feira | Círculo de Oração e culto de libertação |
| Quinta-feira | Culto público |
| Durante a semana | Ensaios de banda, coral e orquestra; preparação de professores |
| Mensal | Ceia, reuniões de obreiros, vigília e culto da UMADEB |
| Periódica | Batismo em águas, sujeito à confirmação da programação |

Essa é a programação publicada da sede, não uma norma para todas as igrejas nem garantia de realização futura sem confirmação. [S23](#s23)

O levantamento das práticas descreve quem dirige ou participa, em que dia a unidade se reúne e como o trabalho ocorre. Inclui o Círculo de Oração organizado pelas irmãs, a vigília que atravessa a madrugada, evangelismo após a EBD, culto ao ar livre na Estação Belém e o uso documentado da expressão “culto de oportunidades” em outro ministério. [Cultos, oração e evangelismo](operacao-ad-belem/cultos-e-praticas.md)

### 8.2 Variações locais

O quadro de horários das igrejas de Jundiaí mostra combinações como domingo, quarta e sexta-feira, além de EBD, círculo de oração e reuniões específicas. Existem diferenças nos dias da Ceia e na distribuição dos cultos com participação dos departamentos. [S24](#s24)

**Correção de domínio informada pelo usuário em 05/12/2026:** apesar das variações documentadas, a Ceia do Senhor deve ser compreendida como recorrência em geral mensal da igreja local, celebrada normalmente num domingo definido pelo pastor/dirigente local e passível de remanejamento. Essa leitura orienta o produto e permanece sujeita à confirmação institucional dos limites formais da delegação. [Ceia como recorrência local](operacao-ad-belem/cultos-e-praticas.md#ceia-como-recorrência-local)

**Não foi encontrada uma medida representativa de quantas vezes por semana cada membro frequenta a igreja.** A frequência dos eventos na agenda não é a frequência individual dos participantes.

**Inferência de produto:** a agenda deve acomodar encontros semanais, regras mensais como “segundo sábado”, exceções, ensaios e eventos com várias sessões. O cadastro não deve restringir a igreja a um único culto por dia.

## 9. Congressos, aniversários e eventos típicos

### 9.1 Eventos documentados

- Congressos e encontros de mulheres, jovens e adolescentes.
- Festividades de varões e atividades infantis.
- EBF, encontros de EBD e escolas bíblicas.
- Congressos e conferências de missões.
- Aniversários de conjuntos, da igreja e celebrações pastorais.
- Formação e preparação de obreiros.

As agendas e publicações mostram eventos em diferentes abrangências: local, setorial, regional e ministerial. [S10](#s10) [S12](#s12) [S22](#s22)

O jornal institucional registra em 2026 os **45 anos da UMADEB**, os **45 anos do Círculo de Oração**, o encontro CREIO e a **80ª Escola Bíblica de Obreiros**. São exemplos da continuidade desses ciclos. [S22](#s22)

### 9.2 Exemplos concretos

**UFADEB — Jardim Ângela:** congresso de quatro dias, em maio de 2025, com preletores, cantores, regentes e mobilização de oração entre igrejas. [S20](#s20)

**UMADEB geral:** encontro de três dias, em julho de 2024, com várias sessões, coral, caravanas e estrutura de alimentação. [S21](#s21)

**Caieiras:** o calendário consultado, referente a 2025, inclui atividades infantis, EBF, missões, casais e eventos de departamentos. Deve ser usado como exemplo histórico de composição de agenda, não como calendário vigente. [S10](#s10)

Não foi encontrada uma regra pública determinando aniversário anual para todo conjunto de toda igreja.

### 9.3 Leitura operacional

**Inferência:** um congresso pode exigir coordenação de tema, programação, convidados, repertório, ensaios, transporte, alimentação, comunicação e equipes. Isso dá contexto às ideias de agenda de pregadores e compartilhamento de kits entre igrejas, sem comprovar ainda a prioridade comercial dessas funcionalidades.

## 10. Perfil social e econômico

### 10.1 O que a pesquisa sustenta

O estudo de Maxwell Fajardo, publicado em 2015, relaciona a expansão assembleiana à urbanização, à migração e à formação de bairros populares. Ao tratar do Belém, identifica diferenças socioeconômicas entre setores e transformações associadas à consolidação dos bairros. [S11](#s11)

**A origem popular da instituição não permite atribuir uma classe social uniforme aos membros atuais.** O estudo oferece contexto histórico e interpretação social, não uma distribuição contemporânea de renda do ministério.

### 10.2 O que permanece desconhecido

Não foi encontrado levantamento público recente e representativo do Ministério do Belém que estabeleça:

| Dimensão | Situação |
|---|---|
| Renda média e distribuição por classe | Não estabelecidas |
| Escolaridade | Não estabelecida |
| Idade, sexo e raça/cor | Não estabelecidos para o conjunto do ministério |
| Profissões e situação de emprego | Não estabelecidas |
| Acesso à internet e familiaridade digital | Não estabelecidos |
| Frequência individual aos cultos | Não estabelecida |
| Orçamento e capacidade de pagamento das igrejas | Não estabelecidos |

A divulgação do Censo 2022 consultada apresenta grandes grupos religiosos, sem identificar denominações específicas. Ela não fornece um perfil estatístico próprio do Ministério do Belém. Esta observação se refere à publicação consultada, não a uma afirmação sobre toda divulgação futura do IBGE. [S25](#s25)

### 10.3 Hipóteses para validar no piloto

- Diferentes níveis de familiaridade digital entre usuários.
- Disponibilidade limitada para tarefas administrativas.
- Variação de equipamentos, conectividade e orçamento.
- Acúmulo de funções por algumas pessoas.
- Necessidade de apoio presencial durante a implantação.

Essas são hipóteses de descoberta, não conclusões demográficas. Não se deve inferir renda, escolaridade ou habilidade digital de uma pessoa por sua religião, idade ou endereço.

## 11. Vida da igreja, ensino e serviço

A campanha de apoio ao Rio Grande do Sul, em 2024, documenta uma mobilização de igrejas, setores, campos, voluntários e sede para coleta, separação e transporte de doações. É evidência de ação coletiva entre diferentes níveis da instituição. [S2](#s2)

Jundiaí descreve escola teológica, escola de música e formação bíblica para diferentes públicos. A pesquisa também encontrou estruturas próprias de adolescentes e atividades regulares de preparação de professores. [S12](#s12) [S9](#s9) [S23](#s23)

**Inferência de produto:** um acervo útil pode reunir conteúdo bíblico e orientação prática para servir na igreja. Materiais sobre transmissão, organização de eventos infantis e formação de equipes são propostas coerentes com esse contexto, mas sua demanda e seus responsáveis editoriais ainda precisam ser validados.

## 12. Implicações para o projeto Koinonia

Estas são diretrizes decorrentes da pesquisa, não um novo catálogo de funcionalidades nem uma alteração automática do escopo já documentado.

| Diretriz | Justificativa | Trade-off |
|---|---|---|
| Distinguir setor e campo | Há diferenças de autonomia e organização | Exige validar regras, mas reduz adaptações posteriores |
| Separar coordenação administrativa e departamentos | Regionais podem atravessar setores ou existir dentro deles | Modelo mais flexível, com configuração inicial controlada |
| Permitir múltiplos vínculos por pessoa | Participações e funções podem se sobrepor | Requer clareza de permissões e prevenção de duplicidade |
| Priorizar agenda e comunicação | A rotina contém muitos eventos recorrentes e especiais | Gera valor frequente, mas depende de responsáveis pela atualização |
| Estabelecer curadoria | Conteúdo e pregadores precisam de reconhecimento institucional | Aumenta confiança, mas demanda responsáveis e revisão |
| Combinar homologação superior e adoção local | A direção coordena; secretaria e líderes operam | Requer treinamento e acompanhamento do uso real |
| Separar núcleo e adaptação ministerial | Ministérios assembleianos são independentes, embora tenham rotinas semelhantes | Evita customizações espalhadas; exige configurar vocabulário, hierarquia, modelos e tema sem multiplicar forks |
| Dimensionar comercialmente por unidades verificadas | Os dados públicos têm datas e abrangências distintas | Projeções iniciais mais conservadoras e verificáveis |

O produto deve exibir a identidade da AD Belém ou da unidade autorizada. **Koinonia permanece como nome interno do projeto.**

Para o desenho técnico, a AD Belém é a primeira **instância ministerial**. Identidade visual, brasão, organograma, modelos documentais, vocabulário e integrações descritos neste documento devem ser tratados como evidência ou configuração dessa instância, não como constantes do núcleo. A semelhança entre ministérios assembleianos favorece reutilização, mas cada ministério terá autoridade, contrato, dados e possivelmente infraestrutura próprios.

## 13. Próximo levantamento e implantação gradual

O levantamento de 03/12/2026 detalha a diretoria, os encargos, as decisões da sede e os fluxos já visíveis nas fontes da igreja. Inclui um diretório de setores com proveniência por ficha e relaciona os sistemas encontrados com os exemplos de documentação em uso ou publicados em cada época. [Pesquisa operacional](operacao-ad-belem/README.md) · [Roteiro de campo](../05-implantacao/plano-de-discovery-operacional.md)

### Amostra inicial recomendada

- Uma sede de setor.
- Três igrejas de portes e condições operacionais diferentes.
- Uma secretaria de campo, para comparar autonomia e processos.
- Representantes de secretaria, tesouraria, pastorado, departamentos e membros.

Essa amostra serve à descoberta operacional; não deve ser apresentada como pesquisa estatística representativa de todo o ministério.

### Insumos a solicitar

| Insumo | O que resolve |
|---|---|
| Organograma atual e responsáveis | Valida níveis, funções e autoridade para homologação |
| Cadastro oficial de unidades | Confirma igrejas ativas, vínculos e abrangência do piloto |
| Calendário anual e rotina semanal | Revela recorrências, sobreposições e responsáveis |
| Modelos de documentos | Expõe solicitações, aprovações e circulação entre unidades |
| Regimentos e políticas aplicáveis | Delimita autonomia e acesso a informações |
| Inventário básico de ferramentas e equipamentos | Orienta migração, treinamento e suporte |

### Roteiro de validação

1. **Piloto:** observar os processos e operar um escopo pequeno em um setor e suas igrejas selecionadas.
2. **Validação:** medir tempo gasto, retrabalho, conclusão das tarefas e uso recorrente; registrar diferenças entre unidades.
3. **Padronização:** homologar regras, materiais de treinamento, importação e suporte com os responsáveis.
4. **Expansão:** replicar por setores e, depois, adaptar para campos conforme a autonomia efetivamente encontrada.

O primeiro marco deve ser um mapa operacional validado, com unidades, pessoas responsáveis, documentos e agenda. A pesquisa pública orienta esse trabalho, mas não substitui a participação da secretaria e da liderança.

## 14. Fontes consultadas

Os links abaixo correspondem às fontes da pesquisa consolidada. Datas indicadas são de publicação ou do período explicitamente documentado; páginas sem data não foram tratadas como censos atuais.

### S1

[AD Belém celebra 90 anos de vida do Pr. José Wellington Bezerra da Costa](https://ad.org.br/ad-belem-celebra-90-anos-de-vida-do-pr-jose-wellington-bezerra-da-costa/) — sede; 15/10/2024. Referência às 2.500 igrejas na capital e Grande São Paulo.

### S2

[Participe da campanha SOS Rio Grande do Sul](https://ad.org.br/participe-da-campanha-sos-rio-grande-do-sul/) — sede; 13/05/2024. Setores, campos e mobilização de doações.

### S3

[CONFRADESP em Revista — nº 02, outubro de 2017](https://confradesp.com.br/wp-content/uploads/2019/01/Confradesp-em-Revista-N%C2%BA.-02-Out.-2017.pdf) — publicação institucional comemorativa dos 90 anos; especialmente página impressa 16. Números históricos e organização em setores e campos. O conteúdo relevante foi localizado na indexação do PDF; a abertura integral apresentou limite de tamanho durante a pesquisa.

### S4

[Transição pastoral no Setor de Osasco](https://ad.org.br/transicao-pastoral-no-setor-de-osasco-sp/) — sede; 01/04/2026. Setor 05, 70 igrejas e mudança de direção.

### S5

[Pastor Presidente](https://ad.org.br/pastor-presidente/) — sede; página biográfica sem data clara de atualização. História da presidência e números apresentados em contexto histórico.

### S6

[AD Ministério do Belém inaugura novo templo em SP](https://ad.org.br/ad-ministerio-do-belem-inaugura-novo-templo-em-sp/) — sede; novembro de 2023. Aniversário, inauguração e participação dos departamentos.

### S7

[Culto de ação de graças celebra 92 anos de vida do pastor José Wellington](https://ad.org.br/culto-de-acao-de-gracas-celebra-92-anos-de-vida-do-pastor-jose-wellington/) — sede; 2026. Liderança e participação musical e institucional.

### S8

[Diretório de igrejas e setores](https://ad.org.br/locations/) — sede; diretório online. Exemplos de localização, sem inferência de total pela paginação.

### S9

[Sobre o CREIO Guarulhos](https://www.creioguarulhos.com.br/sobre) — departamento local. Estrutura e polos regionais; a página identifica seus números de participantes como referentes ao início de 2023.

### S10

[Eventos — AD Belém, Setor 25, Caieiras](https://adcaieiras.org.br/eventos/) — calendário de 2025. Exemplos de grupos e atividades.

### S11

[Fajardo, Maxwell Pinheiro. “Onde a luta se travar”: a expansão das Assembleias de Deus no Brasil urbano (1946–1980)](https://repositorio.unesp.br/server/api/core/bitstreams/e46581bd-a24a-4921-b194-0130f979137f/content) — tese de doutorado, UNESP, 2015. Especialmente páginas impressas 162–175 para organização e diferenças sociais. Contexto acadêmico, não levantamento demográfico atual.

### S12

[A Igreja — AD Jundiaí](https://www.adjundiai.org.br/a-igreja-2) — apresentação institucional. Vínculo com o Ministério do Belém, história, ensino e música.

### S13

[AD Belém Campinas](https://adbelemcampinas.org/) — site institucional. Presença local e estrutura apresentada; conteúdo localizado também pela indexação da página.

### S14

[CONFRADEMS-80 — CGADB](https://cgadb.org.br/confradems-80/) — registro institucional da convenção e lideranças.

### S15

[CONFRADEMS](https://confradems.com.br/) — página institucional de inscrições, com menção a evento no Ministério do Belém em Nova Andradina/MS.

### S16

[Sobre nós — AD Belém USA](https://adbelem.org/about.php) — estrutura nos Estados Unidos. Seu conteúdo não foi usado para estimar o tamanho atual do ministério brasileiro.

### S17

[Estatuto — CONFRADESP](https://confradesp.com.br/estatuto/) — texto institucional publicado. Consultar a versão vigente e os documentos das igrejas antes de definir regras operacionais ou jurídicas.

### S18

[Vem aí! Mais um pré-encontro da UMADEB](https://ad.org.br/vem-ai-mais-um-pre-encontro-da-umadeb/) — sede; 10/06/2024. Regional central composta por 23 setores.

### S19

[Nosso credo](https://ad.org.br/nosso-credo/) — sede. Referência doutrinária institucional.

### S20

[“Como subiu, Jesus voltará”: encontro da UFADEB 14 reforça esperança da volta de Cristo](https://ad.org.br/como-subiu-jesus-voltara-encontro-da-ufadeb-14-reforca-esperanca-da-volta-de-cristo/) — sede; 03/06/2025, sobre evento de maio de 2025.

### S21

[Juventude assembleiana celebra o 43º encontro](https://ad.org.br/juventude-assembleiana-celebra-o-43o-encontro/) — sede; julho de 2024. Programação e organização da UMADEB.

### S22

[Jornal AD Belém](https://ad.org.br/jornal-ad-belem/) — índice institucional das edições. Referências de 2026 a encontros e aniversários; não confundir mês da edição com data exata de cada evento.

### S23

[Programação da sede — Assista ao vivo](https://ad.org.br/watch-live/) — agenda institucional sem data clara de atualização. Confirmar horários antes de divulgar eventos futuros.

### S24

[Horários dos cultos — AD Jundiaí](https://www.adjundiai.org.br/horarios-de-cultos) — quadro por igreja. Exemplos de variação local.

### S25

[Censo Demográfico 2022 — Religiões: resultados preliminares da amostra](https://www.ibge.gov.br/estatisticas/sociais/populacao/22827-censo-demografico-2022.html?edicao=43582&t=resultados) — IBGE; divulgação de 2025. A descrição metodológica consultada apresenta grandes grupos religiosos, sem denominações específicas; conteúdo recuperado pela indexação, com bloqueio de acesso direto durante a pesquisa.
