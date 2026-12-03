package org.koinonia.grupos.api;

import java.util.List;
import java.util.UUID;

/**
 * Leituras de escalas para composição por outros módulos (ex.: indicadores).
 * Interfaces de consulta não carregam regras de escrita e são desenhadas para
 * não vazar além do escopo explícito dos parâmetros.
 */
public interface EscalaConsultas {

    /** Pendências de resposta em escalas publicadas da unidade — base do indicador mínimo. */
    PendenciasEscala pendenciasDaUnidade(UUID unidadeId);

    /** Escalas publicadas da unidade com início no período — base do calendário consolidado. */
    List<EscalaPublicada> escalasPublicadas(UUID unidadeId, java.time.Instant inicio, java.time.Instant fim);

    record EscalaPublicada(java.util.UUID escalaId, String titulo, String grupoNome,
                           java.time.Instant inicioEm, java.time.Instant fimEm) {
    }

    record PendenciasEscala(UUID unidadeId, long escalasPublicadas, long atribuicoesPendentes,
                            long atribuicoesConfirmadas, long atribuicoesRecusadas,
                            List<PendenciaPorGrupo> porGrupo) {
    }

    record PendenciaPorGrupo(UUID grupoId, String grupoNome, long pendentes) {
    }
}
