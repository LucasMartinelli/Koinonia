package org.koinonia.identidade.internal.web;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.koinonia.identidade.api.ContaAutenticada;
import org.koinonia.identidade.api.ContextoAutenticacao;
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
    private final org.springframework.web.servlet.HandlerExceptionResolver resolvedorExcecoes;

    public TokenBearerFilter(IdentityProviderPort identityProvider, AutenticacaoService autenticacaoService,
                             @org.springframework.beans.factory.annotation.Qualifier("handlerExceptionResolver")
                             org.springframework.web.servlet.HandlerExceptionResolver resolvedorExcecoes) {
        this.identityProvider = identityProvider;
        this.autenticacaoService = autenticacaoService;
        this.resolvedorExcecoes = resolvedorExcecoes;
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
            ContextoAutenticacao.definir(conta);
        } catch (RuntimeException e) {
            // o filtro está fora do pipeline MVC — delega ao resolvedor do Spring, que
            // encaminha ao TratamentoErros: UM único escritor de erro na plataforma.
            // Abrange ErroDominio (401 esperado) e qualquer falha inesperada do provedor
            // de identidade (500 sanitizado) — nada escapa cru para o dispatch /error.
            SecurityContextHolder.clearContext();
            ContextoAutenticacao.limpar();
            resolvedorExcecoes.resolveException(request, response, null, e);
            return;
        }
        try {
            chain.doFilter(request, response);
        } finally {
            ContextoAutenticacao.limpar();
            SecurityContextHolder.clearContext();
        }
    }
}
