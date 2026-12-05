package org.koinonia.nucleocomum.internal.web.erros;

import jakarta.servlet.RequestDispatcher;
import jakarta.servlet.http.HttpServletRequest;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.boot.webmvc.error.ErrorController;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Última fronteira do motor de erros: o dispatch /error do container.
 *
 * Exceções lançadas em FILTROS fora do pipeline MVC (ex.: falha inesperada no
 * filtro de autenticação), erros de container e dispatches de erro do servlet
 * jamais passam pelo @RestControllerAdvice — sem este controller, o Spring
 * responderia com o shape padrão do BasicErrorController (timestamp/status/
 * error/message em inglês, com risco de vazar a mensagem da exceção).
 *
 * Invariantes:
 * - NUNCA lê o atributo de mensagem da exceção original — a copy vem do catálogo;
 * - mapeia apenas pelo STATUS decidido pelo container para um CodigoErro da família;
 * - 5xx são logados com o id de requisição (o stack original já foi logado
 *   pelo container ou pelo filtro que falhou).
 */
@RestController
@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
public class ErroContainerController implements ErrorController {

    private static final Logger log = LoggerFactory.getLogger(ErroContainerController.class);

    private final EmissorErroHttp emissor;

    public ErroContainerController(EmissorErroHttp emissor) {
        this.emissor = emissor;
    }

    @RequestMapping("/error")
    public ResponseEntity<CorpoErro> erro(HttpServletRequest request) {
        Object atributo = request.getAttribute(RequestDispatcher.ERROR_STATUS_CODE);
        int status = atributo instanceof Integer codigo ? codigo : 500;
        CodigoErro codigoErro = codigoPara(status);
        if (status >= 500) {
            Object tipo = request.getAttribute(RequestDispatcher.ERROR_EXCEPTION_TYPE);
            log.error("erro de container {} [{}] tipo={}", status, emissor.idRequisicao(request), tipo);
        }
        return ResponseEntity.status(status)
                .body(emissor.corpo(codigoErro, null, null, emissor.idRequisicao(request)));
    }

    /** Mapeia o status do container para o código de catálogo da família — copy sempre amigável. */
    static CodigoErro codigoPara(int status) {
        return switch (status) {
            case 400 -> CodigoErro.ENTRADA_INVALIDA;
            case 401 -> CodigoErro.NAO_AUTENTICADO;
            case 403 -> CodigoErro.NAO_AUTORIZADO;
            case 404 -> CodigoErro.NAO_ENCONTRADO;
            case 405 -> CodigoErro.METODO_NAO_SUPORTADO;
            case 415 -> CodigoErro.FORMATO_NAO_SUPORTADO;
            case 429 -> CodigoErro.MUITAS_TENTATIVAS;
            default -> status >= 500 ? CodigoErro.ERRO_INTERNO : CodigoErro.ENTRADA_INVALIDA;
        };
    }
}
