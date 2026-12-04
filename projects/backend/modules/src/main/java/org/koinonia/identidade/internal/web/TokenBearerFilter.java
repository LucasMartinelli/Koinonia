package org.koinonia.identidade.internal.web;

import tools.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import org.koinonia.identidade.api.ContaAutenticada;
import org.koinonia.identidade.api.IdentityProviderPort;
import org.koinonia.identidade.api.IdentityProviderPort.IdentidadeExterna;
import org.koinonia.identidade.internal.app.AutenticacaoService;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Autentica requisições pelo ID token do provedor enviado em Authorization: Bearer.
 * O app Flutter envia o token diretamente; a troca por cookie de sessão para o
 * backoffice web entra na convergência do cliente, sem mudar este filtro.
 */
@Component
@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
public class TokenBearerFilter extends OncePerRequestFilter {

    private final IdentityProviderPort identityProvider;
    private final AutenticacaoService autenticacaoService;
    private final ObjectMapper objectMapper;

    public TokenBearerFilter(IdentityProviderPort identityProvider, AutenticacaoService autenticacaoService,
                             ObjectMapper objectMapper) {
        this.identityProvider = identityProvider;
        this.autenticacaoService = autenticacaoService;
        this.objectMapper = objectMapper;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String cabecalho = request.getHeader("Authorization");
        if (cabecalho == null || !cabecalho.startsWith("Bearer ")) {
            chain.doFilter(request, response);
            return;
        }
        String token = cabecalho.substring("Bearer ".length()).trim();
        try {
            IdentidadeExterna identidade = identityProvider.verificarIdToken(token);
            ContaAutenticada conta = autenticacaoService.resolverConta(identidade);
            var autenticacao = new UsernamePasswordAuthenticationToken(
                    conta, null, List.of(new SimpleGrantedAuthority("ROLE_CONTA")));
            SecurityContextHolder.getContext().setAuthentication(autenticacao);
            chain.doFilter(request, response);
        } catch (ErroDominio e) {
            SecurityContextHolder.clearContext();
            response.setStatus(e.statusHttp());
            response.setContentType("application/json");
            response.getWriter().write(objectMapper.writeValueAsString(Map.of("erro", Map.of(
                    "codigo", e.codigo(),
                    "mensagem", e.getMessage()))));
        } finally {
            SecurityContextHolder.clearContext();
        }
    }
}
