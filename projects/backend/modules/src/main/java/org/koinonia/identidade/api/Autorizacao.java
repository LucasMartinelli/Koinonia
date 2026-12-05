package org.koinonia.identidade.api;

import java.util.UUID;
import org.koinonia.nucleocomum.api.erros.ErroDominio;

/**
 * Verificação de autorização institucional, consumida pelos application services
 * de todos os módulos — nunca apenas no controller, porque operações de domínio
 * precisam do mesmo controle independente da entrada (HTTP hoje, jobs amanhã).
 * Implementado sobre concessões vigentes no PostgreSQL; o provedor de identidade
 * não conhece papéis nem escopos.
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
     * Exige papel na unidade exata ou por concessão explícita com abrangência
     * UNIDADE_E_SUBORDINADAS em uma unidade superior vigente. Usado apenas em
     * operações cuja matriz permite atuação hierárquica.
     */
    void exigirPapelHierarquico(UUID unidadeId, Papel... papeis);

    /** Mesma avaliação hierárquica sem lançar erro, para a conta da operação corrente. */
    boolean temPapelHierarquico(UUID unidadeId, Papel... papeis);

    /** Avaliação hierárquica explícita sobre uma conta — fonte única da regra de abrangência. */
    boolean temPapelHierarquico(ContaAutenticada conta, UUID unidadeId, Papel... papeis);

    /**
     * Verdadeiro quando a conta possui o papel com abrangência UNIDADE_E_SUBORDINADAS
     * cobrindo a unidade — na própria unidade ou em uma superior. Fonte única usada
     * pela matriz de delegação de concessões.
     */
    boolean temAbrangenciaAmplaSobre(ContaAutenticada conta, UUID unidadeId, Papel papel);

    /**
     * Exige evidência de segundo fator na sessão, para ações privilegiadas.
     *
     * @throws ErroDominio 403 se a sessão não tiver MFA
     */
    void exigirSegundoFator();
}
