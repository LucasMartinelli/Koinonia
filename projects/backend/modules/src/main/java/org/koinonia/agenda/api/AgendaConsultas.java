package org.koinonia.agenda.api;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Leituras de agenda para composição por outros módulos (calendário consolidado).
 * Visibilidade já resolvida pela política de audiência — o consumidor não repete regra.
 */
public interface AgendaConsultas {

    /** Eventos visíveis pela unidade com início no período, audiência já resolvida. */
    List<EventoItem> eventosVisiveis(UUID unidadeId, Instant inicio, Instant fim);

    record EventoItem(UUID eventoId, String titulo, String local, Instant inicioEm, Instant fimEm,
                      String audiencia) {
    }
}
