package org.koinonia.importacao.api;

import java.util.UUID;

/**
 * Leituras de importação para composição por outros módulos (fila de secretaria).
 */
public interface ImportacaoConsultas {

    /** Lotes analisados aguardando decisão da secretaria — item operacional da fila. */
    long lotesAguardandoAprovacao(UUID unidadeId);
}
