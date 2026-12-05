package org.koinonia.identidade.internal.app;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.concurrent.atomic.AtomicLong;
import org.junit.jupiter.api.Test;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;

/**
 * Invariantes de memória e de bloqueio do rate limiter de ativação: origem
 * bloqueada não cria chaves novas, janelas expiradas são removidas e o mapa
 * nunca cresce além da capacidade máxima — mesmo sob força bruta com CPFs variados.
 */
class AtivacaoRateLimiterTest {

    private final AtomicLong epoch = new AtomicLong(Instant.now().getEpochSecond());
    private final Clock clock = new Clock() {
        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return Instant.ofEpochSecond(epoch.get());
        }
    };
    private final AtivacaoRateLimiter limiter = new AtivacaoRateLimiter(clock);

    @Test
    void mesmoCpfEUmaOrigemBloqueiaAposDezTentativas() {
        for (int i = 0; i < 10; i++) {
            assertThatCode(() -> limiter.exigirPermitido("52998224725", "10.0.0.1")).doesNotThrowAnyException();
        }
        assertThatThrownBy(() -> limiter.exigirPermitido("52998224725", "10.0.0.1"))
                .isInstanceOf(ErroDominio.class)
                .extracting(e -> ((ErroDominio) e).codigo()).isEqualTo(CodigoErro.MUITAS_TENTATIVAS);
    }

    @Test
    void cpfsVariadosDaMesmaOrigemBloqueiamNaOrigem() {
        for (int i = 0; i < 30; i++) {
            String cpf = String.format("%011d", 10000000000L + i);
            assertThatCode(() -> limiter.exigirPermitido(cpf, "10.0.0.2")).doesNotThrowAnyException();
        }
        assertThatThrownBy(() -> limiter.exigirPermitido("52998224725", "10.0.0.2"))
                .isInstanceOf(ErroDominio.class);
    }

    @Test
    void origemBloqueadaNaoCriaChavesNovasPorCpf() {
        for (int i = 0; i < 30; i++) {
            limiter.exigirPermitido(String.format("%011d", 20000000000L + i), "10.0.0.3");
        }
        int tamanhoAposBloqueio = limiter.tamanhoInterno();

        // mesmo já bloqueada, o atacante insiste com centenas de CPFs distintos
        for (int i = 0; i < 500; i++) {
            try {
                limiter.exigirPermitido(String.format("%011d", 30000000000L + i), "10.0.0.3");
            } catch (ErroDominio esperado) {
                // bloqueio correto — o que não pode acontecer é crescimento do mapa
            }
        }
        assertThat(limiter.tamanhoInterno()).isEqualTo(tamanhoAposBloqueio);
    }

    @Test
    void janelasExpiradasSaoRemovidasNaManutencao() {
        // enche o mapa além do limiar de manutenção com origens distintas
        for (int i = 0; i < AtivacaoRateLimiter.LIMIAR_MANUTENCAO + 50; i++) {
            limiter.exigirPermitido("52998224725", "10.1." + (i / 256) + "." + (i % 256));
        }
        int tamanhoCheio = limiter.tamanhoInterno();
        assertThat(tamanhoCheio).isGreaterThan(AtivacaoRateLimiter.LIMIAR_MANUTENCAO);

        // avança além da janela: a próxima chamada dispara a varredura de expiradas
        epoch.addAndGet(16 * 60);
        limiter.exigirPermitido("52998224725", "10.9.9.9");

        assertThat(limiter.tamanhoInterno())
                .as("janelas expiradas precisam ser removidas — memória não é função do volume de ataque")
                .isLessThan(10);
    }

    @Test
    void expiradaAJanelaLiberaNovasTentativasLegitimas() {
        for (int i = 0; i < 10; i++) {
            limiter.exigirPermitido("52998224725", "10.0.0.4");
        }
        assertThatThrownBy(() -> limiter.exigirPermitido("52998224725", "10.0.0.4"))
                .isInstanceOf(ErroDominio.class);

        epoch.addAndGet(16 * 60);
        assertThatCode(() -> limiter.exigirPermitido("52998224725", "10.0.0.4")).doesNotThrowAnyException();
    }
}
