package org.koinonia.identidade.internal.infra;

import org.koinonia.identidade.api.IdentityProviderPort;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/**
 * Adapter de desenvolvimento e testes. Aceita tokens no formato
 * {@code dev:<uid>:<email>} ou {@code dev:<uid>}, com sufixo opcional {@code :mfa}
 * para simular sessão com segundo fator. Nunca habilitar em produção:
 * a propriedade koinonia.identidade.provedor deve ser explicitamente "dev".
 */
@Component
@ConditionalOnProperty(name = "koinonia.identidade.provedor", havingValue = "dev", matchIfMissing = true)
public class DevIdentityProviderAdapter implements IdentityProviderPort {

    static final String PROJETO_DEV = "koinonia-dev";

    @Override
    public IdentidadeExterna verificarIdToken(String idToken) {
        if (idToken == null || !idToken.startsWith("dev:")) {
            throw ErroDominio.de("CREDENCIAL_INVALIDA", 401, "Token de identidade inválido ou expirado");
        }
        String[] partes = idToken.split(":");
        if (partes.length < 2 || partes[1].isBlank()) {
            throw ErroDominio.de("CREDENCIAL_INVALIDA", 401, "Token de identidade inválido ou expirado");
        }
        String uid = partes[1];
        String email = partes.length >= 3 && !partes[2].isBlank() ? partes[2] : null;
        boolean segundoFator = partes.length >= 4 && "mfa".equals(partes[3]);
        return new IdentidadeExterna(PROJETO_DEV, uid, email, email != null, segundoFator);
    }
}
