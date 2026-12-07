package org.koinonia.nomeacoes.api;

import java.util.UUID;

/**
 * Porta definida pelo consumidor (nomeações) para o mínimo de coletivos
 * necessário à validação de nomeações em coletivos. Implementada pelo módulo de
 * grupos — a dependência compila em uma única direção (grupos -> nomeacoes),
 * sem ciclo.
 */
public interface ColetivoConsultaPort {

    /**
     * Coletivo existe, pertence à unidade informada e não está dissolvido.
     * Retorno booleano — nomeações não precisa de mais nada do coletivo.
     */
    boolean coletivoAtivoNaUnidade(UUID grupoId, UUID unidadeId);
}
