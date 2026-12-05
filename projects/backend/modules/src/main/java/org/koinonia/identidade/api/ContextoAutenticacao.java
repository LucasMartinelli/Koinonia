package org.koinonia.identidade.api;

import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;

/**
 * Contexto de autenticação da operação corrente, independente de framework web.
 * O filtro HTTP popula por requisição; testes e futuros executores de domínio
 * (worker com ator de sistema) podem populá-lo sem Spring Security no caminho.
 * Sempre limpar ao final da operação para não vazar identidade entre threads.
 */
public final class ContextoAutenticacao {

    private static final ThreadLocal<ContaAutenticada> ATUAL = new ThreadLocal<>();

    private ContextoAutenticacao() {
    }

    public static void definir(ContaAutenticada conta) {
        ATUAL.set(conta);
    }

    public static void limpar() {
        ATUAL.remove();
    }

    /** Conta autenticada da operação ou erro 401 — aplicações sem ator não passam daqui. */
    public static ContaAutenticada exigir() {
        ContaAutenticada conta = ATUAL.get();
        if (conta == null) {
            throw ErroDominio.de(CodigoErro.NAO_AUTENTICADO);
        }
        return conta;
    }
}
