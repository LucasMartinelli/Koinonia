package org.koinonia.identidade.internal.app;

import java.nio.charset.StandardCharsets;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Protege códigos de ativação em repouso com HMAC. Um código vaza do banco não
 * deve ser reutilizável offline; em produção o segredo precisa vir do ambiente.
 */
@Component
public class CodigoAtivacaoProtecao {

    private final byte[] segredo;

    public CodigoAtivacaoProtecao(
            @Value("${koinonia.identidade.ativacao-segredo:dev-inseguro-mudar}") String segredo,
            @Value("${koinonia.identidade.provedor:firebase}") String provedor) {
        if ("dev-inseguro-mudar".equals(segredo) && !"dev".equals(provedor)) {
            throw new IllegalStateException("Segredo de ativação não configurado: defina "
                    + "KOINONIA_IDENTIDADE_ATIVACAO_SEGREDO — o valor de desenvolvimento nunca pode ser usado em produção");
        }
        this.segredo = segredo.getBytes(StandardCharsets.UTF_8);
    }

    public String normalizar(String codigo) {
        return codigo == null ? "" : codigo.trim().toUpperCase();
    }

    public String hash(String codigo) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(segredo, "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal(normalizar(codigo).getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException | InvalidKeyException e) {
            throw new IllegalStateException("Não foi possível proteger o código de ativação", e);
        }
    }
}
