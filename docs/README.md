# Documentação do projeto Koinonia

Esta pasta organiza a documentação do projeto por **momento de decisão**, não apenas por assunto. O objetivo é responder, sem ambiguidade:

1. **por que** o projeto existe;
2. **o que** será construído primeiro;
3. **como** cada parte deve se comportar;
4. **por que** decisões importantes foram tomadas;
5. **como** implantar, validar e comunicar.

> **Status atual:** concepção/descoberta. Nenhum documento representa aprovação institucional, escopo contratual fechado ou compromisso de implementação completa.
>
> **Princípio transversal:** a AD Belém é a primeira instância ministerial, não o limite do produto. Documentos de produto, arquitetura e design devem distinguir o núcleo reutilizável da configuração específica do ministério, permitindo futuras instâncias de outros ministérios das Assembleias de Deus sem reescrita.

## Leitura recomendada

Para entender o projeto pela primeira vez:

1. [README do repositório](../README.md) — visão curta e linguagem acessível.
2. [Perfil institucional da AD Belém](./01-ideacao-e-pesquisa/perfil-institucional-ad-belem.md) — contexto, estrutura, rotinas e lacunas de conhecimento.
3. [Pesquisa de mercado e concepção inicial](./01-ideacao-e-pesquisa/pesquisa-mercado-e-concepcao-inicial.md) — benchmark, sistemas existentes e raciocínio inicial.
4. [PRD — Plataforma integrada AD Belém](./02-produto/prd-plataforma-integrada.md) — proposta de produto, escopo do piloto, métricas e decisões pendentes.
5. [Concepção funcional consolidada](./02-produto/concepcao-funcional-consolidada.md) — catálogo detalhado de módulos, funcionalidades, fluxos e riscos.
6. [Apresentação institucional](./06-comunicacao/apresentacao/README.md) — como comunicar e validar a proposta com os públicos da igreja.

Para avaliar o financiamento do piloto e a mensalidade por igreja, consulte a proposta de preço, os comparáveis brasileiros e a simulação do ponto de equilíbrio. [Modelo de negócio do Koinonia](./02-produto/modelo-de-negocio.md)

Para selecionar as cinco primeiras igrejas, organizar os 90 dias de piloto e decidir quando abrir outro setor, consulte o [roadmap de implantação e expansão](./05-implantacao/plano-piloto.md).

Para entender a operação que o Koinonia pretende assumir, comece pelo dossiê da AD Belém/SP. Ele reúne glossário, diretoria, cargos, sistemas existentes, fluxos de secretaria e tesouraria, planos anunciados e lacunas por módulo. [Dossiê operacional e índices da coleta](./01-ideacao-e-pesquisa/operacao-ad-belem/README.md) · [Roteiro para validação com a igreja](./05-implantacao/plano-de-discovery-operacional.md)

Para dimensionar a rede, consulte os números das Assembleias de Deus por região e UF e os dados específicos das igrejas e sedes do Belém paulista. Para conhecer a rotina de uma igreja, o levantamento de cultos compara a sede central, uma Sede Setorial e igrejas de um campo. [Assembleias de Deus no Brasil](./01-ideacao-e-pesquisa/operacao-ad-belem/assembleias-no-brasil.md) · [Porte e território do Belém, §§ 2 e 4](./01-ideacao-e-pesquisa/perfil-institucional-ad-belem.md) · [Cultos e práticas](./01-ideacao-e-pesquisa/operacao-ad-belem/cultos-e-praticas.md)

Para desenhar uma tela, consulte os componentes e critérios no guia de design. Para implementá-la, use os tokens distribuídos pelo pacote. A pesquisa visual registra a origem das cores, tipografia e assinaturas. [Guia de design](../DESIGN.md) · [Pacote de tokens](../design-system/README.md) · [Pesquisa visual](../design/official-tokens.md) Para compor páginas operacionais do backoffice, consulte os [padrões de experiência administrativa](./02-produto/padroes-experiencia-administrativa.md).

Para acompanhar a construção técnica, consulte o plano da plataforma e o plano de fechamento da Fase 1. Eles distinguem o núcleo crítico da trilha mínima controlada de capacidades adjacentes. [Plano de implementação da plataforma](./plans/2026-12-02-plano-implementacao-plataforma.md) · [Fechamento da Fase 1](./plans/2026-12-03-plano-fechamento-fase1.md)

Para a construção inicial do backoffice, consulte a decisão sobre o shell único e o plano do protótipo navegável 100% mockado. [ADR-0001](./04-decisoes/adr-0001-backoffice-unico-modular.md) · [Spec técnica do backoffice mockado](./03-especificacoes/tecnicas/spec-tecnica-backoffice-mockado.md)

## Estrutura

```text
docs/
  README.md                         # este índice

  00-como-documentar/
    modelo-de-documentacao.md       # diferença entre ideação, PRD, specs e ADRs

  01-ideacao-e-pesquisa/
    perfil-institucional-ad-belem.md
    pesquisa-mercado-e-concepcao-inicial.md
    operacao-ad-belem/               # pesquisa operacional, fontes e índices da coleta

  02-produto/
    prd-plataforma-integrada.md     # fonte de verdade do escopo proposto
    concepcao-funcional-consolidada.md

  03-especificacoes/
    README.md                       # como transformar funcionalidades em specs
    funcionais/                     # comportamento, fluxos, permissões e aceite
    tecnicas/                       # arquitetura, dados, integrações e operação

  04-decisoes/
    README.md
    decision-log.md                 # decisões pendentes e registradas

  05-implantacao/
    README.md                       # piloto, migração, treinamento e suporte

  06-comunicacao/
    apresentacao/
      README.md                     # estratégia de slides, protótipo, vídeo e landing

  plans/                            # planos datados de implementação e fechamento de fases

  99-templates/
    template-spec-funcional.md
    template-spec-tecnica.md
    template-adr.md
```

## O que cada tipo de documento responde

| Tipo | Pergunta principal | Quando usar | Exemplo no projeto |
|---|---|---|---|
| Ideação/pesquisa | “Qual problema existe, para quem, e o que já sabemos?” | Antes de assumir uma solução | Perfil institucional; pesquisa de mercado |
| PRD | “O que vamos construir, para quem, com qual escopo e como mediremos sucesso?” | Antes de detalhar ou implementar | `prd-plataforma-integrada.md` |
| Spec funcional | “Como esta funcionalidade se comporta em todos os casos relevantes?” | Antes de implementar uma fatia | Futura spec de transferência de membros |
| Spec técnica | “Como vamos implementar com segurança, integrações e operação viável?” | Quando houver decisão técnica relevante | Futura spec de identidade e permissões |
| ADR | “Por que escolhemos esta alternativa e quais consequências aceitamos?” | Quando uma decisão difícil for tomada | Futura decisão sobre app existente |
| Implantação | “Como colocamos isso em uso real sem quebrar a rotina?” | Antes de pilotar ou migrar dados | [Plano do piloto](./05-implantacao/plano-piloto.md) |
| Comunicação | “Como explicamos a proposta com clareza e sem prometer demais?” | Em apresentações e validações | Estratégia de slides/vídeo/landing |

## Regras de manutenção

1. **Uma fonte de verdade por assunto.** Não copiar capítulos inteiros entre documentos; referenciar o documento de origem.
2. **O PRD manda no escopo proposto.** O catálogo consolidado detalha o universo possível, mas não significa que tudo entra no piloto como produto completo. Capacidades adjacentes relevantes precisam ter presença mínima controlada — preparação, discovery, integração ou experimento — e decisão explícita; não podem ser simplesmente omitidas.
3. **Specs nascem do PRD e do catálogo.** Uma funcionalidade só está pronta para implementação quando sua fatia tiver fluxos, permissões, estados, erros e critérios de aceite.
4. **Decisões importantes viram ADR.** Especialmente integrações, migração, arquitetura, privacidade, modelo de app e relação com o ADBELEMSP.
5. **Separar fato, hipótese, proposta e decisão.** Este projeto lida com uma instituição real; inferências precisam ser explicitamente marcadas.
6. **Manter IDs estáveis.** Funcionalidades usam `F01`–`F43`; módulos usam `M01`–`M15`; decisões usarão `D-0001` ou `ADR-0001`.
7. **Não usar dados reais de membros em exemplos.** Documentos, protótipos, vídeos e testes devem usar dados fictícios.
8. **Separar núcleo de adaptação ministerial.** Toda regra específica da AD Belém deve ser identificada como configuração da instância. Decisões sobre novos ministérios devem explicitar instância, configuração, extensão ou fork; não presumir multi-tenancy nem compartilhamento de dados.
9. **Usar o vocabulário institucional adotado.** Em textos de produto, interface, fixtures e documentação nova, preferir **Igreja**, **Sede Setorial** e **Sede do Ministério**; evitar “templo”, “congregação” e “comunidade” como nomenclatura do produto. Ao citar fontes históricas ou externas, preservar o vocabulário original e esclarecer quando se trata de citação.

## Lacunas que ainda precisam ser preenchidas

Estas são as próximas peças mais importantes, em ordem sugerida:

- [ ] Modelo de adaptação ministerial: limites do núcleo, pacote de configuração/tema, estratégia de instância e critérios para extensão ou fork.
- [ ] Validação do backoffice mockado com secretaria, tesouraria, pastorado, coordenação e administração.
- [ ] Discovery operacional com secretaria, tesouraria, pastorado e líderes do piloto.
- [ ] Diagnóstico do ADBELEMSP e dos sistemas/planilhas atuais, incluindo fonte oficial por domínio.
- [ ] Primeira spec funcional do núcleo do piloto: estrutura institucional, papéis e cadastro mínimo.
- [ ] Spec funcional da rotina administrativa escolhida para validação ponta a ponta.
- [ ] Spec técnica inicial de identidade, permissões, modelo de dados e auditoria.
- [x] [Proposta de implantação do piloto](./05-implantacao/plano-piloto.md) com critérios de entrada, treinamento e retomada da operação.
- [ ] Matriz de mensagens para apresentação institucional.
- [ ] Inventário curto de provedores e restrições das capacidades adjacentes — WhatsApp, pagamentos, contabilidade, vídeo/transmissão, fontes bíblicas/Harpa, conteúdo editorial, IA e offline — alimentando D-0024 a D-0029.

## Convenção de status

Use um destes valores no cabeçalho de documentos novos:

- **Rascunho:** ainda em elaboração; não use como base de decisão.
- **Em validação:** proposta pronta para ser testada com pessoas responsáveis.
- **Aprovado para piloto:** autorizado apenas para o recorte definido.
- **Vigente:** decisão/documentação atualmente adotada pelo projeto.
- **Obsoleto:** mantido apenas como histórico; apontar o substituto.
