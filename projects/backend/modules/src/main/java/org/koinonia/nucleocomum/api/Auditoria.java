package org.koinonia.nucleocomum.api;

import java.util.UUID;

/**
 * Registra ações críticas na trilha de auditoria. Nunca registrar conteúdo de
 * fichas, documentos, tokens ou motivos pastorais — apenas ator, contexto,
 * referência, horário e resultado.
 */
public interface Auditoria {

    /**
     * Registra na mesma transação do negócio: o evento de sucesso só existe se a
     * operação também for confirmada. Não usar para eventos que precisam sobreviver
     * ao rollback — tentativas negadas/falhas de segurança usam o método independente.
     */
    void registrar(UUID atorContaId, ContextoInstitucional contexto, String acao,
                   String referenciaTipo, UUID referenciaId, ResultadoAuditoria resultado);

    /**
     * Registra em transação própria, confirmada mesmo quando a transação do negócio
     * é revertida. Reservado a eventos de segurança e negação — usar para sucesso
     * criaria auditoria órfã de operações que nunca aconteceram.
     */
    void registrarEventoIndependente(UUID atorContaId, ContextoInstitucional contexto, String acao,
                                     String referenciaTipo, UUID referenciaId, ResultadoAuditoria resultado);

    enum ResultadoAuditoria {
        SUCESSO, NEGADO, ERRO
    }
}
