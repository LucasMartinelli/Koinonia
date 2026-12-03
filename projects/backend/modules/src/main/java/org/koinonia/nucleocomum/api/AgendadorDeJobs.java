package org.koinonia.nucleocomum.api;

import java.time.Duration;

/**
 * Agenda trabalho assíncrono na fila persistente. Deve ser chamado dentro da
 * transação do negócio: a gravação do job é parte do mesmo commit (outbox transacional).
 * A chave de idempotência evita trabalho duplicado mesmo com repetição da operação.
 */
public interface AgendadorDeJobs {

    /**
     * Agenda um job se ainda não existir um com a mesma chave de idempotência.
     *
     * @param tipo             tipo do job, resolvido pelo worker para o processador correspondente
     * @param chaveIdempotencia chave estável — reagendar com a mesma chave é no-op
     * @param payload          conteúdo serializável em JSON (record recomendado)
     * @param atrasoInicial    atraso mínimo antes da primeira tentativa
     */
    void agendar(String tipo, String chaveIdempotencia, Object payload, Duration atrasoInicial);
}
