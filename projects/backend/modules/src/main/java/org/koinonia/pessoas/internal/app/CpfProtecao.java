package org.koinonia.pessoas.internal.app;

import java.nio.charset.StandardCharsets;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Normaliza, valida e protege CPF. O banco guarda apenas HMAC por organização
 * e máscara parcial; nunca o número em claro. O segredo precisa vir do ambiente
 * em produção — o valor default existe somente para desenvolvimento e testes.
 */
@Component
public class CpfProtecao {

    private final byte[] segredo;

    public CpfProtecao(@Value("${koinonia.pessoas.cpf-segredo:dev-inseguro-mudar}") String segredo,
                       @Value("${koinonia.identidade.provedor:firebase}") String provedor) {
        exigirSegredoRealEmProducao(segredo, provedor, "KOINONIA_PESSOAS_CPF_SEGREDO");
        this.segredo = segredo.getBytes(StandardCharsets.UTF_8);
    }

    static void exigirSegredoRealEmProducao(String segredo, String provedor, String variavel) {
        if ("dev-inseguro-mudar".equals(segredo) && !"dev".equals(provedor)) {
            throw new IllegalStateException("Segredo de proteção não configurado: defina " + variavel
                    + " — o valor de desenvolvimento nunca pode ser usado com provedor real");
        }
    }

    public String normalizar(String cpf) {
        if (cpf == null) {
            throw ErroDominio.validacao("cpf", "CPF é obrigatório para pré-habilitar o acesso");
        }
        String normalizado = cpf.replaceAll("\\D", "");
        if (!valido(normalizado)) {
            throw ErroDominio.validacao("cpf", "CPF inválido — verifique os números informados");
        }
        return normalizado;
    }

    public String hash(String organizacaoId, String cpfNormalizado) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(segredo, "HmacSHA256"));
            byte[] resultado = mac.doFinal((organizacaoId + ":" + cpfNormalizado).getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(resultado);
        } catch (NoSuchAlgorithmException | InvalidKeyException e) {
            throw new IllegalStateException("Não foi possível proteger o CPF", e);
        }
    }

    public String mascarar(String cpfNormalizado) {
        return "***.***.***-" + cpfNormalizado.substring(9);
    }

    private boolean valido(String cpf) {
        if (cpf.length() != 11 || cpf.chars().distinct().count() == 1) {
            return false;
        }
        return digito(cpf, 9) == cpf.charAt(9) - '0' && digito(cpf, 10) == cpf.charAt(10) - '0';
    }

    private int digito(String cpf, int posicao) {
        int soma = 0;
        for (int i = 0; i < posicao; i++) {
            soma += (cpf.charAt(i) - '0') * (posicao + 1 - i);
        }
        int resto = (soma * 10) % 11;
        return resto == 10 ? 0 : resto;
    }
}
