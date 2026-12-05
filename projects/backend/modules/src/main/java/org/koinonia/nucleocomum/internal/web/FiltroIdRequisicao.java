package org.koinonia.nucleocomum.internal.web;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.UUID;
import org.slf4j.MDC;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Primeiro filtro da cadeia: garante um identificador de requisição único —
 * honra o X-Request-ID recebido (propagação de gateways/clientes) ou gera um.
 * O id volta no header de resposta, entra no MDC dos logs e no envelope de erro,
 * permitindo correlacionar o erro visto pelo usuário com os logs da plataforma.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
public class FiltroIdRequisicao extends OncePerRequestFilter {

    public static final String HEADER = "X-Request-ID";
    public static final String ATRIBUTO = "koinonia.idRequisicao";
    private static final String MDC_CHAVE = "idRequisicao";
    private static final int TAMANHO_MAXIMO = 100;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String id = request.getHeader(HEADER);
        if (id == null || id.isBlank() || id.length() > TAMANHO_MAXIMO) {
            id = UUID.randomUUID().toString();
        }
        request.setAttribute(ATRIBUTO, id);
        response.setHeader(HEADER, id);
        MDC.put(MDC_CHAVE, id);
        try {
            chain.doFilter(request, response);
        } finally {
            MDC.remove(MDC_CHAVE);
        }
    }
}
