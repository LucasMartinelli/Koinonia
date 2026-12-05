package org.koinonia.identidade.internal.web;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.ContaAutenticada;
import org.koinonia.identidade.api.ConcessaoInfo;
import org.koinonia.identidade.api.Papel;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Capabilities efetivas da conta autenticada. É o contrato que substitui os presets
 * mockados do backoffice: menus, home e ações do cliente passam a derivar desta
 * resposta calculada no servidor, sem reescrever a navegação.
 */
@RestController
@RequestMapping("/api/v1/me")
public class CapabilitiesController {

    private final Autorizacao autorizacao;

    public CapabilitiesController(Autorizacao autorizacao) {
        this.autorizacao = autorizacao;
    }

    @GetMapping("/capabilities")
    public CapabilitiesResposta capabilities() {
        ContaAutenticada conta = autorizacao.contaAtual();
        return new CapabilitiesResposta(
                conta.contaId(),
                conta.pessoaId(),
                conta.email(),
                conta.segundoFator(),
                conta.concessoes().stream().map(ConcessaoResposta::de).toList());
    }

    public record CapabilitiesResposta(UUID contaId, UUID pessoaId, String email, boolean segundoFator,
                                       List<ConcessaoResposta> concessoes) {
    }

    public record ConcessaoResposta(UUID id, String papel, UUID unidadeId, String departamento,
                                    String abrangencia, LocalDate inicioVigencia, LocalDate fimVigencia) {
        static ConcessaoResposta de(ConcessaoInfo c) {
            return new ConcessaoResposta(c.id(), c.papel().name(), c.unidadeId(), c.departamento(),
                    c.abrangencia().name(), c.inicioVigencia(), c.fimVigencia());
        }
    }
}
