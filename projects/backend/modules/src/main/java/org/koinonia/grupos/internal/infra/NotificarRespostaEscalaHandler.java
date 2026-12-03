package org.koinonia.grupos.internal.infra;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.UUID;
import org.koinonia.grupos.api.NotificacaoRespostaEscalaPayload;
import org.koinonia.nucleocomum.api.NotificacaoPort;
import org.koinonia.nucleocomum.api.ProcessadorDeJob;
import org.springframework.stereotype.Component;

/**
 * Envia o e-mail de resposta de escala ao líder. O payload já traz tudo calculado
 * pela transação autorizada — o handler não lê domínio nenhum. Falha transitória do
 * adapter lança exceção e a fila retenta com a mesma chave de idempotência.
 */
@Component
public class NotificarRespostaEscalaHandler implements ProcessadorDeJob {

    private final NotificacaoPort notificacao;
    private final ObjectMapper objectMapper;

    public NotificarRespostaEscalaHandler(NotificacaoPort notificacao, ObjectMapper objectMapper) {
        this.notificacao = notificacao;
        this.objectMapper = objectMapper;
    }

    @Override
    public String tipo() {
        return NotificacaoRespostaEscalaPayload.TIPO_JOB;
    }

    @Override
    public void processar(UUID jobId, String payloadJson) {
        NotificacaoRespostaEscalaPayload payload;
        try {
            payload = objectMapper.readValue(payloadJson, NotificacaoRespostaEscalaPayload.class);
        } catch (Exception e) {
            throw new IllegalStateException("payload inválido para " + tipo(), e);
        }
        String acao = "CONFIRMADA".equals(payload.resposta()) ? "confirmou presença" : "recusou a participação";
        notificacao.enviarEmail(payload.destinatarioEmail(),
                "Resposta na escala: " + payload.tituloEscala(),
                payload.nomeMembro() + " " + acao + " na escala \"" + payload.tituloEscala() + "\".");
    }
}
