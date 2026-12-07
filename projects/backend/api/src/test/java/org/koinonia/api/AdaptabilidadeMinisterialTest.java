package org.koinonia.api;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.koinonia.ministerial.api.ConfigMinisterialPort;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;

/**
 * Prova de adaptabilidade ministerial: a mesma aplicação, sem nenhuma mudança de
 * código, sobe com um segundo pacote fictício de terminologia completamente
 * diferente. Se qualquer módulo de domínio dependesse de tipos fixos do pacote
 * padrão, os códigos deste pacote não existiriam para o núcleo — e o teste
 * não teria o que verificar. O núcleo não conhece nem Belém nem as Colinas.
 */
@SpringBootTest(classes = org.koinonia.ministerial.internal.infra.YamlConfigMinisterialAdapter.class)
@TestPropertySource(properties = {
        "koinonia.ministerial.configuracao=classpath:ministerial/ministerio-alternativo.yml"
})
class AdaptabilidadeMinisterialTest {

    @Autowired
    ConfigMinisterialPort configMinisterial;

    @Test
    void carregaPacoteAlternativoCompleto() {
        var config = configMinisterial.configuracao();
        assertThat(config.slug()).isEqualTo("convencao-das-colinas");
        assertThat(config.tiposUnidade()).containsExactly("SEDE_PRINCIPAL", "PONTO_MISSIONARIO", "ORATORIO_RURAL");
        assertThat(config.categoriasVinculo()).containsExactly("FILIADO", "FREQUENTADOR", "OBREIRO_AUXILIAR");
        assertThat(config.tiposGrupo()).containsExactly("CELULA", "MINISTERIO_DE_LOUVOR", "BRIGADA");
        assertThat(config.departamentos()).containsExactly("LOUVOR", "INFANTIL", "INTERCESSAO");
        assertThat(config.cargosEclesiasticos()).containsExactly("FILIADO", "OBREIRO", "PASTOR_PRESIDENTE");
        assertThat(config.categoriasFinanceiras()).containsExactly("OFERTA_GERAL", "SEMEADURA", "ALUGUEL");
        assertThat(config.identidadeVisual().corPrimaria()).isEqualTo("#114422");
        // nada do pacote padrão vaza para a configuração alternativa
        assertThat(config.tiposUnidade()).doesNotContain("SEDE_DO_MINISTERIO", "IGREJA");
    }
}
