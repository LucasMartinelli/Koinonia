package org.koinonia.nucleocomum.internal.web;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.Test;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.internal.web.erros.EmissorErroHttp;

/**
 * Sanitização estrutural de falhas: mesmo quando a exceção original carrega
 * internals gritantes (SQL, endereços, tokens), a resposta é sempre a copy do
 * catálogo — o texto técnico vive apenas no log.
 */
class SanitizacaoErrosTest {

    private final TratamentoErros tratamento = new TratamentoErros(new EmissorErroHttp());

    private HttpServletRequest requisicao() {
        HttpServletRequest request = mock(HttpServletRequest.class);
        when(request.getAttribute("koinonia.idRequisicao")).thenReturn("req-teste-1");
        return request;
    }

    @Test
    void excecaoInesperadaNuncaVazaDetalheTecnico() {
        var excecaoGritante = new RuntimeException(
                "org.postgresql.util.PSQLException: FATAL: password authentication failed for user koinonia at 10.0.0.5");

        var resposta = tratamento.erroInesperado(excecaoGritante, requisicao());

        assertThat(resposta.getStatusCode().value()).isEqualTo(500);
        var erro = resposta.getBody().erro();
        assertThat(erro.codigo()).isEqualTo("ERRO_INTERNO");
        assertThat(erro.mensagem()).isEqualTo(CodigoErro.ERRO_INTERNO.mensagem());
        assertThat(erro.mensagem()).doesNotContain("PSQL").doesNotContain("password").doesNotContain("10.0.0.5");
        assertThat(erro.idRequisicao()).isEqualTo("req-teste-1");
    }

    @Test
    void erroDeDominio5xxTambemEhSanitizado() {
        // mesmo um ErroDominio mal-encaminhado para 5xx só expõe a mensagem do catálogo
        var erroDominio = org.koinonia.nucleocomum.api.erros.ErroDominio.de(
                CodigoErro.ERRO_INTERNO, "detalhe interno que não pode vazar: connection string jdbc://prod");

        var resposta = tratamento.erroDominio(erroDominio, requisicao());

        var erro = resposta.getBody().erro();
        assertThat(erro.mensagem()).isEqualTo(CodigoErro.ERRO_INTERNO.mensagem());
        assertThat(erro.mensagem()).doesNotContain("jdbc");
    }

    @Test
    void envelopeCarregaCamposEDetalhesQuandoPresentes() {
        var erroDominio = org.koinonia.nucleocomum.api.erros.ErroDominio.de(
                        CodigoErro.FECHAMENTO_NAO_ABERTO, "status atual: PRESTADO")
                .comDetalhe("statusAtual", "PRESTADO");

        var resposta = tratamento.erroDominio(erroDominio, requisicao());

        var erro = resposta.getBody().erro();
        assertThat(erro.codigo()).isEqualTo("FECHAMENTO_NAO_ABERTO");
        assertThat(erro.mensagem()).isEqualTo(CodigoErro.FECHAMENTO_NAO_ABERTO.mensagem());
        assertThat(erro.detalhes()).containsEntry("statusAtual", "PRESTADO");
        assertThat(erro.instante()).isNotNull();
    }

    @Test
    void violacaoDeIntegridadeViraConflitoSemVazarSql() {
        var violacao = new org.springframework.dao.DataIntegrityViolationException(
                "could not execute statement; SQL [n/a]; constraint [fk_evento_unidade]; nested exception is org.hibernate.exception.ConstraintViolationException");

        var resposta = tratamento.erroIntegridade(violacao, requisicao());

        assertThat(resposta.getStatusCode().value()).isEqualTo(409);
        var erro = resposta.getBody().erro();
        assertThat(erro.codigo()).isEqualTo("CONFLITO");
        assertThat(erro.mensagem()).isEqualTo(CodigoErro.CONFLITO.mensagem());
        assertThat(erro.mensagem()).doesNotContain("constraint").doesNotContain("SQL").doesNotContain("hibernate");
    }

    @Test
    void beanValidationNuncaRepassaTemplateInglesMesmoForaDoPadraoConhecido() {
        // template do Hibernate fora dos padrões óbvios — a tradução é por constraint, não heurística
        var campo = new org.springframework.validation.FieldError("alvo", "valor", null, false,
                new String[]{"Min"}, null, "numeric value out of bounds (<3 digits>.<2 digits> expected)");

        var bindingResult = new org.springframework.validation.BeanPropertyBindingResult(new Object(), "alvo");
        bindingResult.addError(campo);
        var excecao = new org.springframework.web.bind.MethodArgumentNotValidException(null, bindingResult);

        var resposta = tratamento.erroValidacaoBean(excecao, requisicao());

        var erro = resposta.getBody().erro();
        assertThat(erro.campos()).containsEntry("valor", "valor abaixo do mínimo permitido");
        assertThat(erro.campos().get("valor")).doesNotContain("numeric").doesNotContain("expected");
    }

    @Test
    void mensagemDoCatalogoEImutavelNaoImportaODetalheTecnico() {
        // invariante anti-cadeia: o detalhe técnico pode crescer/concatenar à vontade
        // (logs) que a copy ao cliente é sempre a constante do catálogo
        String detalheEnorme = "falha: ".repeat(200) + "causa interna profunda";
        var erroDominio = org.koinonia.nucleocomum.api.erros.ErroDominio.de(CodigoErro.NAO_AUTORIZADO, detalheEnorme);

        var resposta = tratamento.erroDominio(erroDominio, requisicao());

        assertThat(resposta.getBody().erro().mensagem()).isEqualTo(CodigoErro.NAO_AUTORIZADO.mensagem());
        assertThat(resposta.getBody().erro().mensagem().length()).isLessThan(200);
    }

    @Test
    void excecaoJacksonEmbrulhadaEmCamadasAindaEhIdentificada() {
        // causa do jackson dois níveis abaixo — wrapper intermediário não deve esconder o campo
        var causaProfunda = new RuntimeException("wrapper intermediário",
                tools.jackson.databind.exc.InvalidFormatException.from(
                        null, "formato inválido", "abc", java.time.LocalDate.class));
        var leitura = new org.springframework.http.converter.HttpMessageNotReadableException(
                "falha de leitura", causaProfunda, null);

        var resposta = tratamento.erroLeituraJson(leitura, requisicao());

        assertThat(resposta.getBody().erro().codigo()).isEqualTo("ENTRADA_INVALIDA");
        assertThat(resposta.getBody().erro().mensagem()).doesNotContain("wrapper").doesNotContain("abc");
    }
}
