package org.koinonia.identidade.internal.infra;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;
import java.io.IOException;
import java.util.Map;
import org.koinonia.identidade.api.IdentityProviderPort;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/**
 * Adapter do Firebase Authentication com Identity Platform. Verifica assinatura,
 * emissor, projeto e validade pelo Admin SDK. Requer as credenciais do projeto no
 * ambiente (GOOGLE_APPLICATION_CREDENTIALS); nunca no repositório. Se a residência
 * de dados de autenticação for recusada institucionalmente, este adapter é
 * substituído por Keycloak sem tocar nos módulos de domínio.
 */
@Component
@ConditionalOnProperty(name = "koinonia.identidade.provedor", havingValue = "firebase")
public class FirebaseIdentityProviderAdapter implements IdentityProviderPort {

    private static final Logger log = LoggerFactory.getLogger(FirebaseIdentityProviderAdapter.class);

    private final FirebaseAuth firebaseAuth;

    public FirebaseIdentityProviderAdapter() {
        if (FirebaseApp.getApps().isEmpty()) {
            try {
                FirebaseApp.initializeApp(FirebaseOptions.builder()
                        .setCredentials(GoogleCredentials.getApplicationDefault())
                        .build());
            } catch (IOException e) {
                throw new IllegalStateException(
                        "Provedor firebase configurado sem credenciais de aplicação no ambiente", e);
            }
        }
        this.firebaseAuth = FirebaseAuth.getInstance();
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
            return new IdentidadeExterna(
                    aud != null ? aud.toString() : "desconhecido",
                    token.getUid(),
                    token.getEmail(),
                    token.isEmailVerified(),
                    segundoFator);
        } catch (FirebaseAuthException e) {
            log.debug("token Firebase rejeitado: {}", e.getErrorCode());
            throw ErroDominio.de("CREDENCIAL_INVALIDA", 401, "Token de identidade inválido ou expirado");
        }
    }
}
