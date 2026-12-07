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
                       String cidade, String uf, String situacao, String codigoInstitucional,
                       boolean operacional, List<String> funcoesVigentes) {

        /**
         * Nível operacional da unidade na hierarquia institucional. Função vigente
         * vence o tipo legado: uma igreja com função de sede setorial é sede setorial
         * mesmo que seu tipo seja IGREJA — toda unidade é antes uma igreja local.
         */
        public String nivelOperacional() {
            if (funcoesVigentes.contains("SEDE_MINISTERIO") || "SEDE_DO_MINISTERIO".equals(tipo)) {
                return "SEDE_MINISTERIO";
            }
            if (funcoesVigentes.contains("SEDE_SETORIAL") || "SEDE_SETORIAL".equals(tipo)) {
                return "SEDE_SETORIAL";
            }
            if ("IGREJA".equals(tipo)) {
                return "IGREJA";
            }
            return "OUTRO";
        }
    }

    /** Unidade superior imediata por subordinação vigente, quando existir. */
    java.util.Optional<UUID> unidadeSuperiorImediata(UUID unidadeId);
}
