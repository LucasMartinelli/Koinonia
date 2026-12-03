package org.koinonia.indicadores.internal.web;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import org.koinonia.agenda.api.AgendaConsultas;
import org.koinonia.grupos.api.EscalaConsultas;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.Papel;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Calendário consolidado da unidade: eventos (com audiência já resolvida) e escalas
 * publicadas numa única linha do tempo ordenada. Projeção de leitura pura — nada é
 * denormalizado, cada item referencia sua origem para navegação.
 */
@RestController
@RequestMapping("/api/v1/unidades")
public class CalendarioController {

    private final AgendaConsultas agendaConsultas;
    private final EscalaConsultas escalaConsultas;
    private final Autorizacao autorizacao;

    public CalendarioController(AgendaConsultas agendaConsultas, EscalaConsultas escalaConsultas,
                                Autorizacao autorizacao) {
        this.agendaConsultas = agendaConsultas;
        this.escalaConsultas = escalaConsultas;
        this.autorizacao = autorizacao;
    }

    public record ItemCalendario(String tipo, UUID origemId, String titulo, String detalhe,
                                 Instant inicioEm, Instant fimEm) {
    }

    @GetMapping("/{unidadeId}/calendario")
    public List<ItemCalendario> calendario(@PathVariable UUID unidadeId,
                                           @RequestParam Instant inicio, @RequestParam Instant fim) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE,
                Papel.LIDER, Papel.TESOUREIRO);
        var itens = new ArrayList<ItemCalendario>();
        for (var evento : agendaConsultas.eventosVisiveis(unidadeId, inicio, fim)) {
            itens.add(new ItemCalendario("EVENTO", evento.eventoId(), evento.titulo(), evento.local(),
                    evento.inicioEm(), evento.fimEm()));
        }
        for (var escala : escalaConsultas.escalasPublicadas(unidadeId, inicio, fim)) {
            itens.add(new ItemCalendario("ESCALA", escala.escalaId(), escala.titulo(), escala.grupoNome(),
                    escala.inicioEm(), escala.fimEm()));
        }
        itens.sort(Comparator.comparing(ItemCalendario::inicioEm));
        return itens;
    }
}
