package org.koinonia.ministerial.api;

import java.util.List;

/**
 * Borda hexagonal da adaptação ministerial. O núcleo não conhece Belém nem
 * ministério nenhum: tipos de unidade, categorias de vínculo, tipos de grupo e
 * identidade visual vêm do pacote carregado. A prova de adaptabilidade é um
 * segundo adapter fictício nos testes, sem tocar nos módulos de domínio.
 */
public interface ConfigMinisterialPort {

    ConfiguracaoMinisterial configuracao();

    record ConfiguracaoMinisterial(String slug, String nomeExibido, List<String> tiposUnidade,
                                   List<String> categoriasVinculo, List<String> tiposGrupo,
                                   List<String> departamentos, List<String> cargosEclesiasticos,
                                   List<String> categoriasFinanceiras,
                                   IdentidadeVisual identidadeVisual) {
    }

    /** Identidade visual institucional do pacote — nunca nos módulos de domínio. */
    record IdentidadeVisual(String corPrimaria, String corSecundaria, String familiaTipografica) {
    }
}
