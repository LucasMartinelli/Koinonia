package org.koinonia.identidade.internal.infra;

import org.koinonia.identidade.api.IdentityProviderPort;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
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
@ConditionalOnProperty(name = "koinonia.identidade.provedor", havingValue = "dev")
public class DevIdentityProviderAdapter implements IdentityProviderPort {

    static final String PROJETO_DEV = "koinonia-dev";

    @Override
    public IdentidadeExterna verificarIdToken(String idToken) {
        if (idToken == null || !idToken.startsWith("dev:")) {
            throw ErroDominio.de(CodigoErro.CREDENCIAL_INVALIDA);
        }
        String[] partes = idToken.split(":");
        if (partes.length < 2 || partes[1].isBlank()) {
            throw ErroDominio.de(CodigoErro.CREDENCIAL_INVALIDA);
        }
        String uid = partes[1];
        String email = partes.length >= 3 && !partes[2].isBlank() ? partes[2] : null;
        boolean segundoFator = partes.length >= 4 && "mfa".equals(partes[3]);
        return new IdentidadeExterna(PROJETO_DEV, uid, email, email != null, segundoFator);
    }

    @Override
    public CredencialPrimeiroAcesso emitirCredencialPrimeiroAcesso(String uid, String email) {
        return new CredencialPrimeiroAcesso(PROJETO_DEV, uid, "dev:" + uid, "BEARER_DEV", false);
    }

    /**
     * Tokens dev são stateless — não há sessão real a invalidar. As revogações são
     * registradas em memória para que os testes de integração provem que os fluxos
     * de recuperação/suspensão chamam a revogação; não há efeito sobre a validação.
     */
    private final java.util.Set<String> revogacoesRegistradas = java.util.concurrent.ConcurrentHashMap.newKeySet();

    @Override
    public void revogarSessoes(String projeto, String uid) {
        revogacoesRegistradas.add(projeto + ":" + uid);
    }

    public boolean revogacaoRegistrada(String projeto, String uid) {
        return revogacoesRegistradas.contains(projeto + ":" + uid);
    }
}
