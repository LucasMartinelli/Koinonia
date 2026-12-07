package org.koinonia.agenda.api;

/**
 * Escopo de divulgação resolvido pela política de visibilidade:
 * - GRUPO: apenas participantes vigentes do grupo vinculado;
 * - DEPARTAMENTO: participantes vigentes de qualquer coletivo do departamento na unidade;
 * - UNIDADE: quem tem vínculo vigente na unidade de origem;
 * - SUBARVORE: unidade de origem e todas as subordinadas (travessia recursiva);
 * - ORGANIZACAO: ministério inteiro;
 * - PUBLICA: todos os anteriores mais visitantes anônimos, com whitelist de campos.
 */
public enum VisibilidadeAudiencia {
    GRUPO,
    DEPARTAMENTO,
    UNIDADE,
    SUBARVORE,
    ORGANIZACAO,
    PUBLICA
}
