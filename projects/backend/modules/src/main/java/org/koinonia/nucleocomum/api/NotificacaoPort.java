package org.koinonia.nucleocomum.api;

/**
 * Borda hexagonal de notificações. O adapter inicial registra e-mails em log no
 * ambiente de desenvolvimento; o adapter transacional real entra com a escolha do
 * provedor. Push e WhatsApp oficial são substituições/composições futuras da mesma porta.
 */
public interface NotificacaoPort {

    void enviarEmail(String destinatario, String assunto, String corpo);
}
