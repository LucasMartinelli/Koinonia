package org.koinonia.nucleocomum.erros;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Locale;
import org.junit.jupiter.api.Test;
import org.koinonia.nucleocomum.api.erros.CodigoErro;

/**
 * Regressão central do motor de erros — inspirada no catalog_coverage_test do
 * Enkomenda, reforçada pelo enum Java: a existência da mensagem já é enforced
 * em compilação (parâmetro obrigatório do enum); aqui o que se protege é o TOM
 * e a coerência do catálogo.
 */
class CatalogoErrosTest {

    private static final List<String> INICIOS_INGLES = List.of(
            "the ", "invalid ", "cannot ", "failed ", "missing ", "not found",
            "unable ", "must ", "required", "error", "internal", "null");

    private static final List<String> JARGAO_TECNICO = List.of(
            "exception", "null", "undefined", "stack", "query", "sql", "jwt", "token inválido ou expirado");

    @Test
    void todaMensagemEhPortuguesaAmigavel() {
        for (CodigoErro codigo : CodigoErro.values()) {
            String mensagem = codigo.mensagem();
            assertThat(mensagem).as("mensagem de %s", codigo).isNotBlank();
            String minuscula = mensagem.toLowerCase(Locale.ROOT);
            for (String inicio : INICIOS_INGLES) {
                assertThat(minuscula).as("mensagem de %s parece inglesa: %s", codigo, mensagem)
                        .doesNotStartWith(inicio);
            }
            for (String jargao : JARGAO_TECNICO) {
                assertThat(minuscula).as("mensagem de %s contém jargão técnico '%s': %s", codigo, jargao, mensagem)
                        .doesNotContain(jargao);
            }
        }
    }

    @Test
    void nomesDosCodigosSaoEstaveisEmMaiusculas() {
        // o nome do enum é o contrato — formato errado quebraria clientes silenciosamente
        for (CodigoErro codigo : CodigoErro.values()) {
            assertThat(codigo.name()).matches("^[A-Z][A-Z0-9_]*$");
        }
    }

    @Test
    void statusHttpEhDeErroEMensagemTerminaPontuada() {
        for (CodigoErro codigo : CodigoErro.values()) {
            assertThat(codigo.statusHttp()).as("status de %s", codigo).isBetween(400, 599);
            // copy amigável é frase completa e pontuada — nunca fragmento técnico
            assertThat(codigo.mensagem().trim()).as("mensagem de %s", codigo).endsWith(".");
        }
    }

    @Test
    void errosInternosNuncaRevelamDetalheOperacional() {
        // mensagens 5xx não podem mencionar componente interno algum — são a face
        // da sanitização: mesmo que a exceção original grite detalhes, o cliente lê só isto
        for (CodigoErro codigo : CodigoErro.values()) {
            if (codigo.statusHttp() >= 500) {
                String minuscula = codigo.mensagem().toLowerCase(Locale.ROOT);
                assertThat(minuscula).doesNotContain("banco").doesNotContain("servidor interno")
                        .doesNotContain("firebase").doesNotContain("fila").doesNotContain("job");
            }
        }
    }
}
