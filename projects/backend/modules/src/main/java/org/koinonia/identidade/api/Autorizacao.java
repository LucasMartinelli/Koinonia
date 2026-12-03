package org.koinonia.identidade.api;

import java.util.UUID;
import org.koinonia.nucleocomum.api.erros.ErroDominio;

/**
 * Verificação de autorização institucional, consumida pelos application services
 * de todos os módulos — nunca apenas no controller, porque o worker executa
 * operações de domínio sem HTTP. Implementado sobre concessões vigentes no PostgreSQL;
 * o provedor de identidade não conhece papéis nem escopos.
 */
public interface Autorizacao {

    /** Conta autenticada da operação corrente. */
    ContaAutenticada contaAtual();

    /**
     * Exige que a conta atual tenha ao menos um dos papéis na unidade informada.
     *
     * @throws ErroDominio 403 se não houver concessão vigente
     */
    void exigirPapel(UUID unidadeId, Papel... papeis);

    /**
     * Exige evidência de segundo fator na sessão, para ações privilegiadas.
     *
     * @throws ErroDominio 403 se a sessão não tiver MFA
     */
    void exigirSegundoFator();
}
