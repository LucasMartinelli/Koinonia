package org.koinonia.agenda.internal.app;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.koinonia.agenda.api.AgendaConsultas;
import org.koinonia.agenda.internal.domain.Evento;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class AgendaConsultasImpl implements AgendaConsultas {

    private final AgendaApplicationService agendaService;

    public AgendaConsultasImpl(AgendaApplicationService agendaService) {
        this.agendaService = agendaService;
    }

    @Override
    public List<EventoItem> eventosVisiveis(UUID unidadeId, Instant inicio, Instant fim) {
        return agendaService.agendaDaUnidade(unidadeId).stream()
                .filter(e -> !e.getInicioEm().isBefore(inicio) && !e.getInicioEm().isAfter(fim))
                .map(this::paraItem)
                .toList();
    }

    private EventoItem paraItem(Evento e) {
        return new EventoItem(e.getId(), e.getTitulo(), e.getLocal(), e.getInicioEm(), e.getFimEm(), e.getAudiencia());
    }
}
