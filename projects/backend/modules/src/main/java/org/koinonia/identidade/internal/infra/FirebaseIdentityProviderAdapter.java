package org.koinonia.identidade.internal.infra;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.auth.oauth2.ServiceAccountCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;
import java.io.IOException;
import java.util.Map;
import org.koinonia.identidade.api.IdentityProviderPort;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/**
 * Adapter do Firebase Authentication com Identity Platform. Verifica assinatura,
 * emissor, projeto e validade pelo Admin SDK. Requer as credenciais do projeto no
 * ambiente (GOOGLE_APPLICATION_CREDENTIALS); nunca no repositório.
 *
 * O projeto é resolvido explicitamente porque a conta interna é indexada por
 * (projeto, uid): se o projeto configurado divergir do aud do ID token, uma
 * segunda conta sem vínculo seria provisionada. Por isso a configuração falha
 * cedo quando não consegue determinar o projeto.
 */
@Component
@ConditionalOnProperty(name = "koinonia.identidade.provedor", havingValue = "firebase")
public class FirebaseIdentityProviderAdapter implements IdentityProviderPort {

    private static final Logger log = LoggerFactory.getLogger(FirebaseIdentityProviderAdapter.class);

    private final FirebaseAuth firebaseAuth;
    private final String projeto;

    public FirebaseIdentityProviderAdapter(
            @Value("${koinonia.identidade.firebase.projeto:${GOOGLE_CLOUD_PROJECT:}}") String projetoConfigurado) {
        try {
            GoogleCredentials credenciais = GoogleCredentials.getApplicationDefault();
            this.projeto = resolverProjeto(credenciais, projetoConfigurado);
            if (FirebaseApp.getApps().isEmpty()) {
                FirebaseApp.initializeApp(FirebaseOptions.builder()
                        .setCredentials(credenciais)
                        .setProjectId(projeto)
                        .build());
            }
            this.firebaseAuth = FirebaseAuth.getInstance();
        } catch (IOException e) {
            throw new IllegalStateException(
                    "Provedor firebase configurado sem credenciais de aplicação no ambiente", e);
        }
    }

    private String resolverProjeto(GoogleCredentials credenciais, String projetoConfigurado) {
        if (projetoConfigurado != null && !projetoConfigurado.isBlank()) {
            return projetoConfigurado;
        }
        if (credenciais instanceof ServiceAccountCredentials contaServico
                && contaServico.getProjectId() != null && !contaServico.getProjectId().isBlank()) {
            return contaServico.getProjectId();
        }
        throw new IllegalStateException(
                "Projeto Firebase não configurado; defina KOINONIA_IDENTIDADE_FIREBASE_PROJETO ou GOOGLE_CLOUD_PROJECT");
    }

    @Override
    public IdentidadeExterna verificarIdToken(String idToken) {
        try {
            FirebaseToken token = firebaseAuth.verifyIdToken(idToken, true);
            boolean segundoFator = false;
            Object firebase = token.getClaims().get("firebase");
            if (firebase instanceof Map<?, ?> mapa) {
                segundoFator = mapa.get("sign_in_second_factor") != null;
            }
            Object aud = token.getClaims().get("aud");
            String projetoToken = aud != null ? aud.toString() : null;
            if (!projeto.equals(projetoToken)) {
                log.warn("token Firebase aceito com aud divergente do projeto configurado");
                throw ErroDominio.de(CodigoErro.CREDENCIAL_INVALIDA);
            }
            return new IdentidadeExterna(
                    projetoToken,
                    token.getUid(),
                    token.getEmail(),
                    token.isEmailVerified(),
                    segundoFator);
        } catch (FirebaseAuthException e) {
            log.debug("token Firebase rejeitado: {}", e.getAuthErrorCode());
            throw ErroDominio.de(CodigoErro.CREDENCIAL_INVALIDA);
        } catch (IllegalArgumentException e) {
            // token vazio/malformado: o SDK não chega a verificar — é credencial inválida, não 500
            log.debug("token Firebase malformado rejeitado antes da verificação");
            throw ErroDominio.de(CodigoErro.CREDENCIAL_INVALIDA);
        }
    }

    /**
     * Emite custom token do Firebase. O cliente precisa chamar signInWithCustomToken;
     * a sessão/refresh contínua passa a ser responsabilidade do SDK Firebase, sem
     * vazar essa decisão para os módulos de domínio.
     */
    @Override
    public CredencialPrimeiroAcesso emitirCredencialPrimeiroAcesso(String uid, String email) {
        try {
            String customToken = firebaseAuth.createCustomToken(uid);
            return new CredencialPrimeiroAcesso(projeto, uid, customToken, "FIREBASE_CUSTOM_TOKEN", true);
        } catch (FirebaseAuthException e) {
            throw new IllegalStateException("Não foi possível emitir a credencial inicial da conta", e);
        }
    }

    @Override
    public void revogarSessoes(String projeto, String uid) {
        if (!this.projeto.equals(projeto)) {
            log.warn("revogação ignorada: projeto divergente do configurado");
            return;
        }
        try {
            firebaseAuth.revokeRefreshTokens(uid);
        } catch (FirebaseAuthException e) {
            throw new IllegalStateException("Não foi possível revogar as sessões da conta no provedor", e);
        }
    }
}
