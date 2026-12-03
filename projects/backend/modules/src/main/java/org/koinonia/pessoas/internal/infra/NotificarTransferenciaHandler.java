package org.koinonia.pessoas.internal.infra;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.UUID;
import org.koinonia.nucleocomum.api.NotificacaoPort;
import org.koinonia.nucleocomum.api.ProcessadorDeJob;
import org.koinonia.pessoas.api.NotificacaoTransferenciaPayload;
import org.springframework.stereotype.Component;

/** Avisa as secretarias de origem e destino sobre a transferência concluída. */
@Component
public class NotificarTransferenciaHandler implements ProcessadorDeJob {

    private final NotificacaoPort notificacao;
    private final ObjectMapper objectMapper;

    public NotificarTransferenciaHandler(NotificacaoPort notificacao, ObjectMapper objectMapper) {
        this.notificacao = notificacao;
        this.objectMapper = objectMapper;
    }

    @Override
    public String tipo() {
        return NotificacaoTransferenciaPayload.TIPO_JOB;
    }

    @Override
    public void processar(UUID jobId, String payloadJson) {
        NotificacaoTransferenciaPayload payload;
        try {
            payload = objectMapper.readValue(payloadJson, NotificacaoTransferenciaPayload.class);
        } catch (Exception e) {
            throw new IllegalStateException("payload inválido para " + tipo(), e);
        }
        notificacao.enviarEmail(payload.destinatarioEmail(),
                "Transferência de vínculo: " + payload.nomePessoa(),
                payload.nomePessoa() + " teve o vínculo transferido de \"" + payload.nomeUnidadeOrigem()
                        + "\" para \"" + payload.nomeUnidadeDestino() + "\".");
    }
}
