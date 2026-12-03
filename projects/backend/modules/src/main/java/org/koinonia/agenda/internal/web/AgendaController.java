package org.koinonia.agenda.internal.web;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.koinonia.agenda.api.VisibilidadeAudiencia;
import org.koinonia.agenda.internal.app.AgendaApplicationService;
import org.koinonia.agenda.internal.domain.Evento;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class AgendaController {

    private final AgendaApplicationService service;

    public AgendaController(AgendaApplicationService service) {
        this.service = service;
    }

    public record CriarEventoRequisicao(UUID grupoId, String titulo, String descricao, String local,
                                        Instant inicioEm, Instant fimEm, String recorrencia, String audiencia) {
    }

    public record EventoResposta(UUID id, UUID unidadeOrigemId, String titulo, String descricao, String local,
                                 Instant inicioEm, Instant fimEm, String recorrencia, String audiencia,
                                 String status) {
        static EventoResposta de(Evento e) {
            return new EventoResposta(e.getId(), e.getUnidadeOrigemId(), e.getTitulo(), e.getDescricao(),
                    e.getLocal(), e.getInicioEm(), e.getFimEm(), e.getRecorrencia(), e.getAudiencia(), e.getStatus());
        }
    }

    @PostMapping("/unidades/{unidadeId}/eventos")
    @ResponseStatus(HttpStatus.CREATED)
    public EventoResposta criar(@PathVariable UUID unidadeId, @RequestBody CriarEventoRequisicao req) {
        var evento = service.criarEvento(unidadeId, req.grupoId(), req.titulo(), req.descricao(),
                req.local(), req.inicioEm(), req.fimEm(), req.recorrencia(),
                VisibilidadeAudiencia.valueOf(req.audiencia()));
        return EventoResposta.de(evento);
    }

    @PostMapping("/eventos/{eventoId}/cancelamento")
    public EventoResposta cancelar(@PathVariable UUID eventoId) {
        return EventoResposta.de(service.cancelarEvento(eventoId));
    }

    @GetMapping("/unidades/{unidadeId}/agenda")
    public List<EventoResposta> agenda(@PathVariable UUID unidadeId) {
        return service.agendaDaUnidade(unidadeId).stream().map(EventoResposta::de).toList();
    }
}
