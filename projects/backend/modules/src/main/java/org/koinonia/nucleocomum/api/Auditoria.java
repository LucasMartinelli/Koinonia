package org.koinonia.nucleocomum.api;

import java.util.UUID;

/**
 * Registra ações críticas na trilha de auditoria, na mesma transação do negócio.
 * Nunca registrar conteúdo de fichas, documentos, tokens ou motivos pastorais —
 * apenas ator, contexto, referência, horário e resultado.
 */
public interface Auditoria {

    void registrar(UUID atorContaId, ContextoInstitucional contexto, String acao,
                   String referenciaTipo, UUID referenciaId, ResultadoAuditoria resultado);

    enum ResultadoAuditoria {
        SUCESSO, NEGADO, ERRO
    }
}
