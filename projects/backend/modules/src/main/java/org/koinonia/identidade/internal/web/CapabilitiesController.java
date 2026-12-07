package org.koinonia.identidade.internal.web;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.internal.app.CapacidadesEfetivasService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Capabilities efetivas da conta autenticada. É o contrato que substitui os presets
 * mockados do backoffice: menus, home e ações do cliente passam a derivar desta
 * resposta calculada no servidor, sem reescrever a navegação.
 *
 * A resposta carrega, por concessão, o conjunto efetivo de capabilities já
 * derivado de papel × nível da unidade × departamento × abrangência × nomeações
 * organizacionais — o cliente nunca recalcula a matriz.
 */
@RestController
@RequestMapping("/api/v1/me")
public class CapabilitiesController {

    private final Autorizacao autorizacao;
    private final CapacidadesEfetivasService capacidades;

    public CapabilitiesController(Autorizacao autorizacao, CapacidadesEfetivasService capacidades) {
        this.autorizacao = autorizacao;
        this.capacidades = capacidades;
    }

    @GetMapping("/capabilities")
    public CapabilitiesResposta capabilities() {
        var conta = autorizacao.contaAtual();
        var porUnidade = capacidades.resolver(conta).stream().map(c ->
                new ConcessaoResposta(
                        c.concessao().id(),
                        c.concessao().papel().name(),
                        c.unidade().id(),
                        c.unidade().tipo(),
                        c.unidade().nivelOperacional(),
                        c.unidade().operacional(),
                        c.concessao().departamento(),
                        c.concessao().abrangencia().name(),
                        c.concessao().inicioVigencia(),
                        c.concessao().fimVigencia(),
                        c.capabilities().stream().map(Enum::name).sorted().toList(),
                        c.escopoSubordinadas()))
                .toList();
        return new CapabilitiesResposta(
                conta.contaId(),
                conta.pessoaId(),
                conta.email(),
                conta.segundoFator(),
                porUnidade);
    }

    public record CapabilitiesResposta(UUID contaId, UUID pessoaId, String email, boolean segundoFator,
                                       List<ConcessaoResposta> concessoes) {
    }

    public record ConcessaoResposta(UUID id, String papel, UUID unidadeId, String unidadeTipo,
                                    String unidadeNivel, boolean unidadeOperacional, String departamento,
                                    String abrangencia, LocalDate inicioVigencia, LocalDate fimVigencia,
                                    List<String> capabilities, List<UUID> escopoSubordinadas) {
    }
}
