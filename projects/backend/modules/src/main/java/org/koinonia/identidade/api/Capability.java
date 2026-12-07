package org.koinonia.identidade.api;

/**
 * Capacidades efetivas da plataforma — o vocabulário único que o backoffice
 * consome para menus, rotas e ações por linha. Capabilities são derivadas no
 * servidor a partir de concessões, nível da unidade, departamento e nomeações;
 * nunca são concedidas diretamente nem calculadas no cliente.
 *
 * Convenção: capacidade de módulo simples (PESSOAS, AGENDA) habilita leitura e
 * operação básica do próprio escopo; capacidades com sufixo de ação controlam
 * atos com peso institucional (lançar, homologar, nomear, emitir).
 */
public enum Capability {
    INICIO,
    PESSOAS,
    PESSOAS_GERENCIAR,
    SOLICITACOES,
    SOLICITACOES_APROVAR,
    DOCUMENTOS,
    DOCUMENTOS_EMITIR,
    AGENDA,
    AGENDA_GERIR,
    GRUPOS,
    GRUPOS_GERENCIAR,
    GRUPOS_NOMEAR,
    ESCALAS,
    AVISOS,
    AVISOS_PUBLICAR,
    EBD,
    EBD_GERIR,
    BATISMO,
    BATISMO_VALIDAR,
    BATISMO_ORGANIZAR,
    TESOURARIA,
    TESOURARIA_LANCAR,
    TESOURARIA_CONFIRMAR,
    TESOURARIA_ESTORNAR,
    TESOURARIA_HOMOLOGAR,
    RELATORIOS,
    RELATORIOS_REVISAR,
    RELATORIOS_DRILLDOWN,
    ESTRUTURA,
    ESTRUTURA_GERENCIAR,
    ACESSOS,
    ACESSOS_CONCEDER,
    ACESSOS_REVOGAR,
    ACOLHIMENTO,
    ACOLHIMENTO_GERENCIAR
}
