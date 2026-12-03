package org.koinonia.nucleocomum.internal.infra;

import org.koinonia.nucleocomum.api.NotificacaoPort;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Adapter inicial de e-mail: registra no log em vez de enviar. Serve ao
 * desenvolvimento e à homologação da fila antes da escolha do provedor transacional.
 * A propriedade koinonia.notificacao.email.falhar força falhas transitórias para
 * demonstrar que a fila retenta sem perder o negócio — usado nos testes da jornada.
 */
@Component
public class EmailLogNotificacaoAdapter implements NotificacaoPort {

    private static final Logger log = LoggerFactory.getLogger(EmailLogNotificacaoAdapter.class);

    private final boolean falhar;

    public EmailLogNotificacaoAdapter(@Value("${koinonia.notificacao.email.falhar:false}") boolean falhar) {
        this.falhar = falhar;
    }

    @Override
    public void enviarEmail(String destinatario, String assunto, String corpo) {
        if (falhar) {
            throw new IllegalStateException("Falha de envio simulada (koinonia.notificacao.email.falhar=true)");
        }
        log.info("e-mail registrado (adapter de log) — destinatário: {}, assunto: {}", destinatario, assunto);
    }
}
