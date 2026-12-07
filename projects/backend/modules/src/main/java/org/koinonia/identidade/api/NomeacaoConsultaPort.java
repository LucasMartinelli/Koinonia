package org.koinonia.identidade.api;

import java.util.UUID;

/**
 * Porta definida pelo consumidor (identidade) para o mínimo de nomeações
 * necessário à derivação de capabilities efetivas. Implementada pelo módulo de
 * nomeações — a dependência compila em uma única direção (nomeacoes -> identidade),
 * sem ciclo. Consulta estritamente booleana: identidade não precisa nem pode
 * carregar o histórico organizacional da pessoa.
 */
public interface NomeacaoConsultaPort {

    /** Pessoa possui nomeação vigente do tipo na unidade (departamento opcional). */
    boolean temNomeacaoVigente(UUID pessoaId, UUID unidadeId, String tipo, String departamento);

    /** Pessoa é líder vigente do coletivo informado — base da alçada departamental de líderes. */
    boolean ehLiderVigenteDoColetivo(UUID pessoaId, UUID grupoId);
}
