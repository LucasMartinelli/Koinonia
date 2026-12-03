package org.koinonia.nucleocomum.api;

import java.util.UUID;

/**
 * Processador de um tipo de job, implementado no worker. O payload chega como
 * JSON e deve ser desserializado pelo processador no contrato do módulo produtor.
 */
public interface ProcessadorDeJob {

    String tipo();

    void processar(UUID jobId, String payloadJson);
}
