package org.koinonia.batismo.internal.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.koinonia.batismo.internal.app.BatismoApplicationService;
import org.koinonia.batismo.internal.domain.CandidatoBatismo;
import org.koinonia.batismo.internal.domain.EdicaoBatismal;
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
public class BatismoController {

    private final BatismoApplicationService service;

    public BatismoController(BatismoApplicationService service) {
        this.service = service;
    }

    public record CandidatoResposta(UUID id, UUID pessoaId, String tipoEntrada, String etapa, UUID edicaoId) {
        static CandidatoResposta de(CandidatoBatismo c) {
            return new CandidatoResposta(c.getId(), c.getPessoaId(), c.getTipoEntrada(), c.getEtapa(), c.getEdicaoId());
        }
    }

    public record InscricaoRequisicao(@NotNull UUID pessoaId, @NotBlank String tipoEntrada,
                                      @Size(max = 500) String observacao) {
    }

    @PostMapping("/unidades/{unidadeId}/batismo/candidatos")
    @ResponseStatus(HttpStatus.CREATED)
    public CandidatoResposta inscrever(@PathVariable UUID unidadeId, @Valid @RequestBody InscricaoRequisicao req) {
        return CandidatoResposta.de(service.inscrever(unidadeId, req.pessoaId(), req.tipoEntrada(), req.observacao()));
    }

    @GetMapping("/unidades/{unidadeId}/batismo/candidatos")
    public List<CandidatoResposta> candidatos(@PathVariable UUID unidadeId) {
        return service.candidatosDaUnidade(unidadeId).stream().map(CandidatoResposta::de).toList();
    }

    public record AvancoRequisicao(@NotBlank String novaEtapa, @NotBlank String etapaEsperada) {
    }

    @PostMapping("/batismo/candidatos/{candidatoId}/avanco")
    public CandidatoResposta avancar(@PathVariable UUID candidatoId, @Valid @RequestBody AvancoRequisicao req) {
        return CandidatoResposta.de(service.avancar(candidatoId, req.novaEtapa(), req.etapaEsperada()));
    }

    @PostMapping("/batismo/candidatos/{candidatoId}/desistencia")
    public CandidatoResposta desistir(@PathVariable UUID candidatoId) {
        return CandidatoResposta.de(service.desistencia(candidatoId));
    }

    public record EdicaoRequisicao(@NotBlank @Size(max = 200) String titulo, @NotNull LocalDate data,
                                   @Size(max = 200) String local) {
    }

    public record EdicaoResposta(UUID id, String titulo, LocalDate data, String local, String status) {
        static EdicaoResposta de(EdicaoBatismal e) {
            return new EdicaoResposta(e.getId(), e.getTitulo(), e.getData(), e.getLocal(), e.getStatus());
        }
    }

    @PostMapping("/unidades/{unidadeId}/batismo/edicoes")
    @ResponseStatus(HttpStatus.CREATED)
    public EdicaoResposta criarEdicao(@PathVariable UUID unidadeId, @Valid @RequestBody EdicaoRequisicao req) {
        return EdicaoResposta.de(service.criarEdicao(unidadeId, req.titulo(), req.data(), req.local()));
    }

    @GetMapping("/unidades/{unidadeId}/batismo/edicoes")
    public List<EdicaoResposta> edicoes(@PathVariable UUID unidadeId) {
        return service.edicoesDaUnidade(unidadeId).stream().map(EdicaoResposta::de).toList();
    }

    public record EncaminhamentoRequisicao(@NotNull UUID edicaoId) {
    }

    @PostMapping("/batismo/candidatos/{candidatoId}/encaminhamento")
    public CandidatoResposta encaminhar(@PathVariable UUID candidatoId,
                                        @Valid @RequestBody EncaminhamentoRequisicao req) {
        return CandidatoResposta.de(service.encaminhar(candidatoId, req.edicaoId()));
    }

    @PostMapping("/batismo/edicoes/{edicaoId}/realizacao")
    public EdicaoResposta realizar(@PathVariable UUID edicaoId) {
        return EdicaoResposta.de(service.realizarEdicao(edicaoId));
    }
}
