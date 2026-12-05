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

    /**
     * Emite a credencial inicial de uma conta ativada presencialmente. Em um
     * provedor com custom token, o token retornado ainda precisa ser trocado
     * pelo cliente; no adapter dev ele já é o bearer utilizável.
     */
    CredencialPrimeiroAcesso emitirCredencialPrimeiroAcesso(String uid, String email);

    record CredencialPrimeiroAcesso(String projeto, String uid, String token, String tipoToken,
                                   boolean exigeTrocaNoCliente) {
    }

    /**
     * Revoga todos os refresh tokens do usuário no provedor — as sessões existentes
     * morrem na próxima renovação e, como a verificação checa revogação, os ID tokens
     * já emitidos também passam a ser recusados. Uso obrigatório na recuperação de
     * acesso (o aparelho perdido precisa morrer) e na suspensão/encerramento.
     * Falha do provedor propaga: operação de segurança não completa pela metade.
     */
    void revogarSessoes(String projeto, String uid);
}
