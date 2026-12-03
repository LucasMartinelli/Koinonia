# Modelo de documentação — ideação, PRD, specs e decisões

> **Camada:** governança da documentação  
> **Tipo:** guia de trabalho  
> **Status:** vigente para organização inicial  
> **Última atualização:** 2026-12-02

Este guia define uma estrutura simples e profissional para um projeto do porte do Koinonia. Ele evita dois extremos comuns: documentação solta demais para orientar decisões ou documentação pesada demais para ser mantida.

## 1. Linha de maturação

```text
Ideação/pesquisa → PRD → spec funcional → spec técnica → implementação → piloto → aprendizado
        ↑                                                                             ↓
        └──────────────── decisões, ajustes de escopo e novas evidências ──────────────┘
```

Cada camada responde uma pergunta diferente. Misturar tudo em um único documento torna difícil saber o que é evidência, o que é proposta e o que já foi decidido.

## 2. Camadas

| Camada | Pergunta respondida | Conteúdo esperado | Não deve conter | Quando atualizar |
|---|---|---|---|---|
| Ideação e pesquisa | Por que isto importa? | Contexto, evidências, benchmarks, personas, hipóteses, lacunas | Compromisso de escopo ou solução final | Quando surgirem novas evidências ou entrevistas |
| PRD | O que será construído primeiro e por quê? | Problema, objetivos, usuários, escopo, fora de escopo, métricas, riscos, dependências | Todos os detalhes de telas e regras | Quando escopo, prioridade ou métricas mudarem |
| Spec funcional | Como uma funcionalidade se comporta? | Fluxos, estados, permissões, validações, erros, mensagens, critérios de aceite | Decisões de frameworks ou banco de dados | Antes e durante implementação da fatia |
| Spec técnica | Como implementar e operar? | Arquitetura, modelo de dados, integrações, segurança, migração, observabilidade, testes | Reexplicar todo o negócio | Antes de implementação técnica relevante |
| ADR | Por que esta decisão? | Contexto, decisão, alternativas, consequências, reversibilidade | Documentação completa da feature | Quando uma decisão estrutural for tomada |
| Implantação | Como colocar em uso real? | Piloto, migração, treinamento, suporte, rollback, métricas de adoção | Catálogo completo do produto | Em cada onda de implantação |
| Comunicação | Como explicar e validar? | Narrativa, públicos, slides, protótipo, FAQ, vídeo, restrições de promessa | Decisões ainda não aprovadas como se fossem fatos | Quando a narrativa ou o piloto mudar |

## 3. Relação entre os documentos atuais

| Documento atual | Papel na estrutura | Como usar |
|---|---|---|
| [Perfil institucional AD Belém](../01-ideacao-e-pesquisa/perfil-institucional-ad-belem.md) | Ideação/pesquisa de contexto | Entender organização, rotinas e lacunas antes de desenhar regras |
| [Pesquisa de mercado e concepção inicial](../01-ideacao-e-pesquisa/pesquisa-mercado-e-concepcao-inicial.md) | Ideação/pesquisa de mercado | Preservar benchmark e o achado sobre o ADBELEMSP |
| [PRD — Plataforma integrada](../02-produto/prd-plataforma-integrada.md) | Documento de produto | Definir escopo proposto, métricas, riscos e perguntas a responder |
| [Concepção funcional consolidada](../02-produto/concepcao-funcional-consolidada.md) | Fonte detalhada de produto/spec de alto nível | Consultar módulos, fichas F01–F43, dependências e fluxos integrados |
| [Apresentação institucional](../06-comunicacao/apresentacao/README.md) | Comunicação/validação | Preparar narrativa e peças sem expor decisões não aprovadas |

## 4. Critérios de prontidão

### 4.1 Um PRD está pronto para validação quando tiver

- problema e usuários claramente descritos;
- objetivos e métricas propostas;
- escopo e fora de escopo;
- dependências e integrações críticas;
- riscos de privacidade, migração e adoção;
- decisões pendentes com os participantes necessários.

### 4.2 Uma spec funcional está pronta para implementação quando tiver

- objetivo da fatia e vínculo com `Fxx`/`Mxx`;
- usuários, papéis e permissões;
- fluxo principal e fluxos alternativos;
- estados vazios, erro, indisponibilidade e casos de exceção;
- regras de validação e de auditoria;
- critérios de aceite verificáveis;
- dados fictícios para testes e protótipos.

### 4.3 Uma spec técnica está pronta quando tiver

- arquitetura proposta e limites dos módulos;
- separação entre núcleo, configuração ministerial e instância;
- modelo de dados e regras de retenção;
- integrações e contratos esperados;
- segurança, permissões e privacidade;
- migração/importação e reversão;
- estratégia de testes, observabilidade e rollout.

## 5. Convenções

### Nomes de arquivos

Use nomes estáveis, em minúsculas, sem datas no nome:

- `spec-f03-membros-e-familias.md`
- `spec-f07-transferencia-entre-congregacoes.md`
- `spec-tecnica-identidade-e-permissoes.md`
- `adr-0001-relacao-com-adbelemsp.md`

### Status recomendados

- `rascunho`
- `em validação`
- `aprovado para piloto`
- `vigente`
- `obsoleto`

### IDs estáveis

- `M01`–`M15`: módulos de produto.
- `F01`–`F43`: funcionalidades do catálogo consolidado.
- `D-0001` em diante: decisões pendentes ou registradas no log.
- `ADR-0001` em diante: decisões arquiteturais ou estruturais formalizadas.

## 6. Regras de qualidade

1. **Não duplicar.** Se uma informação já existe, linkar. Exceção: pequenos resumos de contexto.
2. **Declarar incerteza.** Use “fato observado”, “hipótese”, “proposta” ou “decisão pendente”.
3. **Evitar linguagem comercial absoluta.** Não prometer economia de tempo ou adoção antes de medir.
4. **Proteger dados.** Nunca usar dados reais de membros, crianças, contribuições ou atendimento pastoral em exemplos.
5. **Documentar exceções.** Em processos eclesiásticos, exceções e casos de borda costumam ser mais importantes que o caminho feliz.
6. **Registrar reversibilidade.** Decisões de migração, integração e contrato precisam indicar como desfazer ou conviver.
7. **Escrever para pessoas não técnicas quando possível.** A validação depende de secretaria, tesouraria, pastorado e lideranças.
8. **Classificar o que é núcleo e o que é ministério.** Em specs e ADRs, registrar se cada regra pertence ao núcleo reutilizável, à configuração da instância AD Belém ou a uma exceção local. Isso preserva a adaptação futura para outros ministérios sem impor multi-tenancy prematuro.

## 7. Estrutura ideal de pastas

A estrutura atual já implementa esta recomendação:

```text
docs/
  00-como-documentar/     # como o próprio projeto documenta decisões
  01-ideacao-e-pesquisa/  # contexto, benchmark, evidências e hipóteses
  02-produto/             # PRD e catálogo funcional consolidado
  03-especificacoes/      # specs implementáveis, separadas por funcional/técnica
  04-decisoes/            # log de decisões e ADRs
  05-implantacao/         # piloto, migração, treinamento, suporte e rollback
  06-comunicacao/         # narrativa, apresentação, vídeo, landing e FAQ
  99-templates/           # modelos reutilizáveis
```

## 8. O que fazer quando surgir uma nova ideia

1. Registrar como hipótese ou nota de discovery, não como compromisso.
2. Identificar qual problema ela resolve e para quem.
3. Verificar se já existe funcionalidade relacionada no catálogo.
4. Se for candidata ao piloto, levar ao PRD e discutir trade-offs.
5. Se entrar no escopo, criar spec funcional antes de implementar.
6. Se exigir decisão estrutural, registrar ADR.
