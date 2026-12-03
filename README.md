# Koinonia

Koinonia é o nome interno de uma plataforma em concepção para ministérios das Assembleias de Deus. O primeiro ministério atendido é o Ministério do Belém, sediado em São Paulo. A proposta é oferecer um software como serviço (SaaS) white-label, com a identidade visual do ministério ou da unidade autorizada, para integrar o trabalho das secretarias, a coordenação entre igrejas e a participação dos membros.

Outros ministérios — como Santo Amaro, Madureira ou Vitória em Cristo — devem poder adotar instâncias próprias com tema, vocabulário, hierarquia, modelos e integrações específicos. Essa adaptabilidade é um requisito de arquitetura, não um compromisso de expansão comercial no piloto.

O projeto parte de uma hipótese a validar com as congregações. Reunir cadastros, agendas e solicitações em um só lugar pode reduzir o tempo gasto procurando informações e repetindo registros em sistemas, planilhas e grupos de mensagens.

## Como funcionaria

- **Secretarias e pastores** usariam um painel web para manter cadastros, atender solicitações e acompanhar pendências. Cada congregação cuidaria de sua rotina, e o setor poderia acompanhar as demandas que envolvem várias igrejas.
- **Líderes e membros** teriam acesso pelo celular. Um líder poderia organizar a escala do coral, por exemplo, e cada participante consultaria a data do ensaio e confirmaria sua presença.
- **Visitantes** poderiam consultar endereços, horários de cultos e eventos públicos sem criar conta.

As permissões dependeriam da função, da unidade e do departamento de cada pessoa. O setor poderia consultar um resumo das pendências das congregações, com acesso a fichas individuais apenas quando autorizado.

## Piloto proposto

O primeiro passo é observar como as igrejas usam o aplicativo ADBELEMSP e os demais sistemas para decidir o que aproveitar, integrar ou desenvolver. A proposta é começar com um setor e três a cinco congregações, incluindo a sede setorial.

O piloto reuniria cadastro básico, grupos, escalas, agenda e avisos. As secretarias escolheriam uma rotina para testar do início ao fim, como a transferência de um membro entre congregações. O uso pelas igrejas e o tempo gasto nessa tarefa orientariam a decisão de expandir para outros setores e incorporar recursos como ensino, tesouraria e compartilhamento de materiais.

## Arquitetura preliminar

O backoffice único e modular em Angular e o app de membros em Flutter usam a mesma API. O **Firebase Authentication com Identity Platform** cuida do login e do segundo fator. A API verifica a identidade com o Firebase Admin SDK e consulta no PostgreSQL o que a pessoa pode fazer em cada unidade. Visitantes podem consultar a agenda pública sem entrar.

A primeira fatia de construção do backoffice é um protótipo web navegável **100% mockado**, já contemplando vários perfis e contextos antes da integração real. Ele está em `projects/admin`. [Plano do backoffice mockado](docs/03-especificacoes/tecnicas/spec-tecnica-backoffice-mockado.md)

**Princípio de desacoplamento.** Os clientes e a API devem depender de contratos, permissões e configuração, não de regras ou textos fixos da AD Belém. O núcleo modela pessoas, unidades, vínculos, eventos e documentos de forma genérica; um pacote de adaptação ministerial reúne tema, brasão, vocabulário, hierarquia homologada, modelos documentais e integrações. O piloto pode operar uma única instância, mas nenhum fluxo deve presumir que Belém é o único ministério possível.

```mermaid
flowchart TB
    accTitle: Arquitetura preliminar do Koinonia
    accDescr: O backoffice Angular e o app Flutter usam Firebase para login e acessam a API Spring Boot pelo Cloudflare Tunnel. Na VPS, a API grava dados e tarefas no PostgreSQL. O worker processa a fila. API e worker acessam o R2 privado, e o worker envia e-mail.

    subgraph clientes["Interfaces do Koinonia"]
        direction TB
        painel("<b>Backoffice e site público</b><br/>Angular · navegador")
        app("<b>App de membros</b><br/>Flutter · Android e iOS<br/>Flutter Web em avaliação")
    end

    firebase("<b>Firebase Authentication</b><br/>Login e segundo fator")

    subgraph origem["VPS do piloto · Docker Compose"]
        api("<b>API do Koinonia</b><br/>Spring Boot · API REST")
        banco[("<b>PostgreSQL</b><br/>Dados e permissões")]
        worker("<b>Worker</b><br/>Spring Boot · tarefas da fila")
        api -->|"Grava dados e tarefas"| banco
        worker -->|"Reserva tarefas"| banco
    end

    clientes -->|"Login nas áreas privadas"| firebase
    clientes -->|"HTTPS · Cloudflare Tunnel"| api

    r2[("<b>Cloudflare R2</b><br/>Arquivos privados")]
    email("<b>E-mail transacional</b><br/>Avisos aos participantes")
    api -.->|"Firebase Admin SDK"| firebase
    api --> r2
    worker --> r2
    worker --> email

    linkStyle default stroke:#778398,stroke-width:1.6px
    classDef cliente fill:#FFFFFF,stroke:#005AAA,color:#0F2E5A,stroke-width:1.5px
    classDef identidade fill:#F8C200,stroke:#0F2E5A,color:#343132,stroke-width:1.5px
    classDef servico fill:#0F2E5A,stroke:#0F2E5A,color:#FFFFFF,stroke-width:1.5px
    classDef dado fill:#F5F7FA,stroke:#005AAA,color:#0F2E5A,stroke-width:1.5px
    class painel,app cliente
    class firebase identidade
    class api,worker servico
    class banco,r2,email dado
    style clientes fill:#F5F7FA,stroke:#D3D4D6,color:#343132
    style origem fill:#FFFFFF,stroke:#D3D4D6,color:#343132
```

**Da escala ao aviso.** Quando um membro confirma presença, a API grava a resposta e a tarefa de notificação na mesma transação. A secretaria já pode ver a confirmação enquanto o worker envia o e-mail. [Especificação técnica e inventário de artefatos](docs/03-especificacoes/tecnicas/spec-tecnica-arquitetura-alto-nivel-mvp.md)

O Cloudflare Workers Static Assets distribui o build Angular. Se o Flutter Web for adotado, o app de membros terá uma publicação web própria. A distribuição nas lojas e a relação com o ADBELEMSP seguem em avaliação. [Decisão D-0009](docs/04-decisoes/decision-log.md)


## Desenvolvimento

```bash
npm run admin:start      # backoffice mockado em http://localhost:4200/gestao/inicio
npm run admin:verify     # typecheck, lint, testes unitários e build do admin
npm run admin:test:e2e   # fluxos Playwright do admin
npm run tokens:check     # verifica tokens do design system
```

A licença PrimeUI local é configurada sem commitar chave; detalhes em [projects/admin/README.md](projects/admin/README.md).

## Documentação

A documentação completa está organizada em [docs/README.md](docs/README.md), separando pesquisa, PRD, especificações, decisões, implantação e comunicação. O documento central de produto é o [PRD da plataforma integrada](docs/02-produto/prd-plataforma-integrada.md).

Para construir ou revisar interfaces, consulte os papéis visuais e exemplos no guia de design. O pacote de tokens reúne os arquivos editáveis, as exportações para código e as instruções de validação. [Guia de design](DESIGN.md) · [Pacote de tokens](design-system/README.md)
