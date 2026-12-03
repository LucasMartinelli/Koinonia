package org.koinonia.agenda.internal.web;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.koinonia.agenda.internal.app.AgendaApplicationService;
import org.koinonia.agenda.internal.domain.Evento;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Única superfície anônima da plataforma. A serialização passa exclusivamente por esta
 * projeção com whitelist de campos — a entidade jamais vaza: nada de organizador,
 * descrição interna ou metadados. Campos expostos: o que um visitante precisa para
 * decidir visitar (título, horário, local, unidade de origem).
 */
@RestController
@RequestMapping("/api/v1/publico")
public class PublicoAgendaController {

    private final AgendaApplicationService service;

    public PublicoAgendaController(AgendaApplicationService service) {
        this.service = service;
    }

    /** Whitelist explícita — adicionar campo aqui é decisão consciente de exposição pública. */
    public record EventoPublicoResposta(UUID id, String titulo, String local,
                                        Instant inicioEm, Instant fimEm, UUID unidadeOrigemId) {
    }

    @GetMapping("/agenda")
    public List<EventoPublicoResposta> agendaPublica() {
        return service.agendaPublica().stream()
                .map(e -> new EventoPublicoResposta(e.getId(), e.getTitulo(), e.getLocal(),
                        e.getInicioEm(), e.getFimEm(), e.getUnidadeOrigemId()))
                .toList();
    }
}
