package org.koinonia.identidade.internal.app;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Clock;
import java.util.HexFormat;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.springframework.stereotype.Component;

/**
 * Proteção inicial contra força bruta no endpoint público de ativação.
 * Limita tanto o par CPF+origem quanto a origem isolada, porque variar o CPF
 * não pode bastar para contornar o bloqueio. É deliberadamente em memória no
 * piloto de instância única; antes de escala horizontal precisa virar limite distribuído.
 *
 * Invariantes de memória: a origem é avaliada ANTES do par CPF+origem — origem
 * bloqueada não cria chaves novas. Janelas expiradas são removidas na manutenção
 * e o mapa tem capacidade máxima: estourada a capacidade, novas chaves são
 * recusadas (fail-closed) em vez de crescer sem limite.
 */
@Component
public class AtivacaoRateLimiter {

    private static final int MAX_POR_CPF_ORIGEM = 10;
    private static final int MAX_POR_ORIGEM = 30;
    private static final long JANELA_SEGUNDOS = 15 * 60;

    /** Acima disso, cada chamada varre o mapa removendo janelas expiradas. */
    static final int LIMIAR_MANUTENCAO = 1_000;

    /** Teto absoluto de chaves vivas: memória do limiter é limitada por construção. */
    static final int CAPACIDADE_MAXIMA = 50_000;

    private final Map<String, Janela> janelas = new ConcurrentHashMap<>();
    private final Clock clock;

    public AtivacaoRateLimiter() {
        this(Clock.systemUTC());
    }

    AtivacaoRateLimiter(Clock clock) {
        this.clock = clock;
    }

    public void exigirPermitido(String cpf, String origem) {
        String cpfNormalizado = cpf == null ? "" : cpf.replaceAll("\\D", "");
        String origemNormalizada = origem == null || origem.isBlank() ? "-" : origem;
        registrarEExigir("origem:" + origemNormalizada, MAX_POR_ORIGEM);
        registrarEExigir("cpf-origem:" + cpfNormalizado + "|" + origemNormalizada, MAX_POR_CPF_ORIGEM);
    }

    /** Exposto para testes de invariante de memória. */
    int tamanhoInterno() {
        return janelas.size();
    }

    private void registrarEExigir(String chaveOriginal, int maximo) {
        long agora = clock.instant().getEpochSecond();
        if (janelas.size() > LIMIAR_MANUTENCAO) {
            removerExpiradas(agora);
        }
        String chave = hash(chaveOriginal);
        if (!janelas.containsKey(chave) && janelas.size() >= CAPACIDADE_MAXIMA) {
            throw ErroDominio.de(CodigoErro.MUITAS_TENTATIVAS);
        }
        Janela janela = janelas.compute(chave, (k, atual) -> {
            if (atual == null || agora - atual.inicioEpoch > JANELA_SEGUNDOS) {
                return new Janela(agora, 1);
            }
            atual.tentativas++;
            return atual;
        });
        if (janela.tentativas > maximo) {
            throw ErroDominio.de(CodigoErro.MUITAS_TENTATIVAS);
        }
    }

    private void removerExpiradas(long agora) {
        janelas.entrySet().removeIf(entrada -> agora - entrada.getValue().inicioEpoch > JANELA_SEGUNDOS);
    }

    private String hash(String valor) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                    .digest(valor.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    private static class Janela {
        final long inicioEpoch;
        int tentativas;

        Janela(long inicioEpoch, int tentativas) {
            this.inicioEpoch = inicioEpoch;
            this.tentativas = tentativas;
        }
    }
}
