package org.koinonia.pessoas.api;

/**
 * Conteúdo completo do aviso de transferência às secretarias de origem e destino,
 * calculado na transação autorizada — o worker apenas envia, sem ler domínio.
 */
public record NotificacaoTransferenciaPayload(String destinatarioEmail, String nomePessoa,
                                              String nomeUnidadeOrigem, String nomeUnidadeDestino) {

    public static final String TIPO_JOB = "NOTIFICAR_TRANSFERENCIA_PESSOA";
}
