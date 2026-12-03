package org.koinonia.indicadores.internal.web;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.UUID;
import org.koinonia.agenda.api.AgendaConsultas;
import org.koinonia.grupos.api.EscalaConsultas;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.pessoas.api.PessoasOperacoes;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Calendário do membro na superfície /me: eventos e escalas de TODAS as unidades em
 * que ele tem vínculo vigente, deduplicados e ordenados. É a projeção que o app
 * renderiza — composição sobre as portas publicadas, sem regra de visibilidade
 * repetida aqui (a audiência já vem resolvida).
 */
@RestController
@RequestMapping("/api/v1/me")
public class MeCalendarioController {

    private final AgendaConsultas agendaConsultas;
    private final EscalaConsultas escalaConsultas;
    private final PessoasOperacoes pessoas;
    private final Autorizacao autorizacao;

    public MeCalendarioController(AgendaConsultas agendaConsultas, EscalaConsultas escalaConsultas,
                                  PessoasOperacoes pessoas, Autorizacao autorizacao) {
        this.agendaConsultas = agendaConsultas;
        this.escalaConsultas = escalaConsultas;
        this.pessoas = pessoas;
        this.autorizacao = autorizacao;
    }

    public record ItemMeuCalendario(String tipo, UUID origemId, String titulo, String detalhe,
                                    Instant inicioEm, Instant fimEm) {
    }

    @GetMapping("/calendario")
    public List<ItemMeuCalendario> meuCalendario(@RequestParam Instant inicio, @RequestParam Instant fim) {
        var conta = autorizacao.contaAtual();
        if (conta.pessoaId() == null) {
            return List.of();
        }
        var unidades = pessoas.unidadesVinculadas(conta.pessoaId());
        // dedupe por origem: o mesmo evento é visível por mais de uma unidade do membro
        var itens = new LinkedHashMap<String, ItemMeuCalendario>();
        for (UUID unidadeId : unidades) {
            for (var evento : agendaConsultas.eventosVisiveis(unidadeId, inicio, fim)) {
                itens.putIfAbsent("E" + evento.eventoId(), new ItemMeuCalendario("EVENTO", evento.eventoId(),
                        evento.titulo(), evento.local(), evento.inicioEm(), evento.fimEm()));
            }
            for (var escala : escalaConsultas.escalasPublicadas(unidadeId, inicio, fim)) {
                itens.putIfAbsent("S" + escala.escalaId(), new ItemMeuCalendario("ESCALA", escala.escalaId(),
                        escala.titulo(), escala.grupoNome(), escala.inicioEm(), escala.fimEm()));
            }
        }
        var ordenado = new ArrayList<>(itens.values());
        ordenado.sort(Comparator.comparing(ItemMeuCalendario::inicioEm));
        return ordenado;
    }
}
