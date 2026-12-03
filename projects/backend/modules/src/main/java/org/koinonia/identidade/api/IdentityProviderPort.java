package org.koinonia.identidade.api;

/**
 * Borda hexagonal do provedor de identidade externo. O adapter inicial é o
 * Firebase Authentication (Identity Platform); Keycloak é a substituição prevista
 * se a residência de dados de autenticação for recusada institucionalmente.
 * Nenhum módulo de domínio conhece o provedor — apenas esta porta.
 */
public interface IdentityProviderPort {

    /**
     * Verifica um ID token emitido pelo provedor: assinatura, emissor, projeto e validade.
     *
     * @throws org.koinonia.nucleocomum.api.erros.ErroDominio com status 401 se inválido, expirado ou revogado
     */
    IdentidadeExterna verificarIdToken(String idToken);

    /**
     * Identidade verificada pelo provedor externo. O segundo fator é evidência da sessão,
     * exigida apenas em ações privilegiadas.
     */
    record IdentidadeExterna(String projeto, String uid, String email,
                             boolean emailVerificado, boolean segundoFator) {
    }
}
