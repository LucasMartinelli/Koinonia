package org.koinonia.acolhimento.internal.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.koinonia.acolhimento.internal.app.AcolhimentoApplicationService;
import org.koinonia.acolhimento.internal.domain.Acolhimento;
import org.koinonia.acolhimento.internal.domain.Encaminhamento;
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
public class AcolhimentoController {

    private final AcolhimentoApplicationService service;

    public AcolhimentoController(AcolhimentoApplicationService service) {
        this.service = service;
    }

    public record AcolhimentoResposta(UUID id, String nome, String telefone, String origem,
                                      LocalDate primeiroContatoEm, String estagio) {
        static AcolhimentoResposta de(Acolhimento a) {
            return new AcolhimentoResposta(a.getId(), a.getNome(), a.getTelefone(), a.getOrigem(),
                    a.getPrimeiroContatoEm(), a.getEstagio());
        }
    }

    public record RegistroRequisicao(@NotBlank @Size(max = 200) String nome, @Size(max = 30) String telefone,
                                     @Size(max = 100) String origem, LocalDate primeiroContatoEm,
                                     @Size(max = 500) String observacao) {
    }

    @PostMapping("/unidades/{unidadeId}/acolhimento/pessoas")
    @ResponseStatus(HttpStatus.CREATED)
    public AcolhimentoResposta registrar(@PathVariable UUID unidadeId, @Valid @RequestBody RegistroRequisicao req) {
        return AcolhimentoResposta.de(service.registrar(unidadeId, req.nome(), req.telefone(), req.origem(),
                req.primeiroContatoEm(), req.observacao()));
    }

    @GetMapping("/unidades/{unidadeId}/acolhimento/pessoas")
    public List<AcolhimentoResposta> daUnidade(@PathVariable UUID unidadeId) {
        return service.daUnidade(unidadeId).stream().map(AcolhimentoResposta::de).toList();
    }

    public record PassagemRequisicao(@NotBlank @Size(max = 40) String tipo, @Size(max = 500) String anotacao) {
    }

    @PostMapping("/acolhimento/pessoas/{acolhimentoId}/passagens")
    public void passagem(@PathVariable UUID acolhimentoId, @Valid @RequestBody PassagemRequisicao req) {
        service.registrarPassagem(acolhimentoId, req.tipo(), req.anotacao());
    }

    public record EncaminhamentoRequisicao(UUID grupoId, @Size(max = 60) String departamento) {
    }

    public record EncaminhamentoResposta(UUID id, UUID grupoId, String departamento, String status, String parecer) {
        static EncaminhamentoResposta de(Encaminhamento e) {
            return new EncaminhamentoResposta(e.getId(), e.getGrupoId(), e.getDepartamento(), e.getStatus(),
                    e.getParecer());
        }
    }

    @PostMapping("/acolhimento/pessoas/{acolhimentoId}/encaminhamentos")
    @ResponseStatus(HttpStatus.CREATED)
    public EncaminhamentoResposta encaminhar(@PathVariable UUID acolhimentoId,
                                             @Valid @RequestBody EncaminhamentoRequisicao req) {
        return EncaminhamentoResposta.de(service.encaminhar(acolhimentoId, req.grupoId(), req.departamento()));
    }

    public record RespostaRequisicao(@NotBlank String status, @Size(max = 500) String parecer) {
    }

    @PostMapping("/acolhimento/encaminhamentos/{encaminhamentoId}/resposta")
    public EncaminhamentoResposta responder(@PathVariable UUID encaminhamentoId,
                                            @Valid @RequestBody RespostaRequisicao req) {
        return EncaminhamentoResposta.de(service.responder(encaminhamentoId, req.status(), req.parecer()));
    }

    @GetMapping("/grupos/{grupoId}/acolhimento/pendentes")
    public List<EncaminhamentoResposta> pendentes(@PathVariable UUID grupoId) {
        return service.encaminhamentosPendentes(grupoId).stream().map(EncaminhamentoResposta::de).toList();
    }
}
