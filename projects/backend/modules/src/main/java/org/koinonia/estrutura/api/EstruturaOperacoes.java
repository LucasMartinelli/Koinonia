package org.koinonia.estrutura.api;

import java.util.List;
import java.util.UUID;

/**
 * Operações de consulta da estrutura institucional expostas aos demais módulos.
 * Tipos de unidade e de relação são códigos da configuração ministerial —
 * nunca valores fixos do núcleo.
 */
public interface EstruturaOperacoes {

    UnidadeInfo consultarUnidade(UUID unidadeId);

    List<UnidadeInfo> unidadesDaOrganizacao(UUID organizacaoId);

    /** Unidades subordinadas direta ou indiretamente, por relações vigentes de subordinação. */
    List<UUID> unidadesSubordinadas(UUID unidadeId);

    /** Unidades superiores direta ou indiretamente — o caminho da unidade até a raiz da hierarquia. */
    List<UUID> unidadesSuperiores(UUID unidadeId);

    record UnidadeInfo(UUID id, UUID organizacaoId, String tipo, String nome, String bairro,
                       String cidade, String uf, String situacao) {
    }
}
