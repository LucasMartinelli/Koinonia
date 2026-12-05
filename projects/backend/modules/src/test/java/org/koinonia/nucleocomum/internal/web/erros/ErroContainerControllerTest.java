package org.koinonia.nucleocomum.internal.web.erros;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import jakarta.servlet.RequestDispatcher;
import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.Test;
import org.koinonia.nucleocomum.api.erros.CodigoErro;

/**
 * O dispatch /error do container é a última fronteira do motor: mesmo quando uma
 * exceção explode num filtro fora do pipeline MVC, a resposta é o envelope do
 * catálogo — nunca o shape padrão do Spring (timestamp/error/message em inglês)
 * e nunca a mensagem da exceção original.
 */
class ErroContainerControllerTest {

    private final ErroContainerController controller = new ErroContainerController(new EmissorErroHttp());

    private HttpServletRequest requisicaoDeErro(int status) {
        HttpServletRequest request = mock(HttpServletRequest.class);
        when(request.getAttribute(RequestDispatcher.ERROR_STATUS_CODE)).thenReturn(status);
        when(request.getAttribute("koinonia.idRequisicao")).thenReturn("req-container-1");
        // o container expõe a mensagem da exceção original neste atributo —
        // o controller jamais pode lê-la
        when(request.getAttribute(RequestDispatcher.ERROR_MESSAGE)).thenReturn(
                "PSQLException: connection to 10.0.0.5:5432 refused, password file /secret/pgpass");
        return request;
    }

    @Test
    void erro500DeContainerSaiSanitizadoNoEnvelope() {
        var resposta = controller.erro(requisicaoDeErro(500));

        var erro = resposta.getBody().erro();
        assertThat(resposta.getStatusCode().value()).isEqualTo(500);
        assertThat(erro.codigo()).isEqualTo("ERRO_INTERNO");
        assertThat(erro.mensagem()).isEqualTo(CodigoErro.ERRO_INTERNO.mensagem());
        assertThat(erro.mensagem()).doesNotContain("PSQL").doesNotContain("10.0.0.5").doesNotContain("password");
        assertThat(erro.idRequisicao()).isEqualTo("req-container-1");
        assertThat(erro.instante()).isNotNull();
    }

    @Test
    void familiasDeStatusMapeiamParaCodigosDoCatalogo() {
        assertThat(ErroContainerController.codigoPara(400)).isEqualTo(CodigoErro.ENTRADA_INVALIDA);
        assertThat(ErroContainerController.codigoPara(401)).isEqualTo(CodigoErro.NAO_AUTENTICADO);
        assertThat(ErroContainerController.codigoPara(403)).isEqualTo(CodigoErro.NAO_AUTORIZADO);
        assertThat(ErroContainerController.codigoPara(404)).isEqualTo(CodigoErro.NAO_ENCONTRADO);
        assertThat(ErroContainerController.codigoPara(405)).isEqualTo(CodigoErro.METODO_NAO_SUPORTADO);
        assertThat(ErroContainerController.codigoPara(415)).isEqualTo(CodigoErro.FORMATO_NAO_SUPORTADO);
        assertThat(ErroContainerController.codigoPara(429)).isEqualTo(CodigoErro.MUITAS_TENTATIVAS);
        assertThat(ErroContainerController.codigoPara(500)).isEqualTo(CodigoErro.ERRO_INTERNO);
        assertThat(ErroContainerController.codigoPara(503)).isEqualTo(CodigoErro.ERRO_INTERNO);
    }

    @Test
    void statusDesconhecido4xxCaiEmEntradaInvalidaSemVazar() {
        var resposta = controller.erro(requisicaoDeErro(422));
        assertThat(resposta.getBody().erro().codigo()).isEqualTo("ENTRADA_INVALIDA");
        assertThat(resposta.getBody().erro().mensagem()).doesNotContain("PSQL");
    }
}
