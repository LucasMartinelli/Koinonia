package org.koinonia.identidade.api;

import java.util.List;
import java.util.UUID;

/**
 * Porta definida pelo consumidor (identidade) para o mínimo de estrutura
 * institucional necessário à autorização e à gestão de acessos: hierarquia de
 * unidades e dados básicos da unidade. Implementada pelo módulo de estrutura —
 * a dependência compila em uma única direção (estrutura -> identidade), sem ciclo.
 */
public interface EstruturaInstitucionalPort {

    /** Unidades superiores diretas ou indiretamente — caminho da unidade até a raiz. */
    List<UUID> unidadesSuperiores(UUID unidadeId);

    /** Subordinadas diretas ou indiretas da unidade — o escopo consolidado de abrangência ampla. */
    List<UUID> unidadesSubordinadas(UUID unidadeId);

    UnidadeBasica consultarUnidade(UUID unidadeId);

    record UnidadeBasica(UUID id, UUID organizacaoId, String situacao, String tipo,
                         boolean operacional, String nivelOperacional) {
    }
}
