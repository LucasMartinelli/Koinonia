package org.koinonia.nucleocomum.internal.web.erros;

import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.internal.web.FiltroIdRequisicao;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.stereotype.Component;

/**
 * Fábrica única do envelope de erro da plataforma. Exceções fora do pipeline MVC
 * (filtro de autenticação, entry point) são delegadas ao HandlerExceptionResolver,
 * que encaminha ao TratamentoErros — assim todo erro, de qualquer camada, passa
 * por aqui com mensagem do catálogo e id de requisição.
 */
@Component
@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
public class EmissorErroHttp {

    public String idRequisicao(HttpServletRequest request) {
        Object id = request == null ? null : request.getAttribute(FiltroIdRequisicao.ATRIBUTO);
        return id instanceof String texto ? texto : null;
    }

    public CorpoErro corpo(CodigoErro codigo, Map<String, String> campos,
                           Map<String, String> detalhes, String idRequisicao) {
        return CorpoErro.de(codigo, campos, detalhes, idRequisicao);
    }

}
