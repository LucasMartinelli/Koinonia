package org.koinonia.grupos.api;

/**
 * Conteúdo completo do e-mail de resposta de escala, calculado na transação do
 * negócio — o worker não precisa ler domínio nenhum para enviar. Dados transitórios
 * da fila, nunca registrados em log.
 */
public record NotificacaoRespostaEscalaPayload(String destinatarioEmail, String nomeMembro, String tituloEscala,
                                               String resposta) {

    public static final String TIPO_JOB = "NOTIFICAR_RESPOSTA_ESCALA";
}
