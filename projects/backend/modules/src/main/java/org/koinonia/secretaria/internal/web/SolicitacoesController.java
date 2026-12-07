package org.koinonia.secretaria.internal.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.koinonia.secretaria.internal.app.SolicitacoesApplicationService;
import org.koinonia.secretaria.internal.domain.Solicitacao;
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
public class SolicitacoesController {

    private final SolicitacoesApplicationService service;

    public SolicitacoesController(SolicitacoesApplicationService service) {
        this.service = service;
    }

    public record SolicitacaoRequisicao(@NotBlank @Size(max = 40) String tipo,
                                        @NotNull UUID pessoaId,
                                        UUID unidadeDestinoId,
                                        @Size(max = 500) String detalhe) {
    }

    public record SolicitacaoResposta(UUID id, String tipo, UUID pessoaId, UUID unidadeOrigemId,
                                      UUID unidadeDestinoId, String status, String etapa, UUID custodiaUnidadeId,
                                      String detalhe, String motivoEncerramento, Instant criadoEm) {
        static SolicitacaoResposta de(Solicitacao s) {
            return new SolicitacaoResposta(s.getId(), s.getTipo(), s.getPessoaId(), s.getUnidadeOrigemId(),
                    s.getUnidadeDestinoId(), s.getStatus(), s.getEtapa(), s.getCustodiaUnidadeId(), s.getDetalhe(),
                    s.getMotivoEncerramento(), s.getCriadoEm());
        }
    }

    public record TrilhaResposta(String acao, String etapa, UUID unidadeId, String parecer, Instant criadoEm) {
    }

    @PostMapping("/unidades/{unidadeId}/solicitacoes")
    @ResponseStatus(HttpStatus.CREATED)
    public SolicitacaoResposta criar(@PathVariable UUID unidadeId, @Valid @RequestBody SolicitacaoRequisicao req) {
        return SolicitacaoResposta.de(service.criar(req.tipo(), req.pessoaId(), unidadeId, req.unidadeDestinoId(),
                req.detalhe()));
    }

    @GetMapping("/unidades/{unidadeId}/solicitacoes/fila")
    public List<SolicitacaoResposta> fila(@PathVariable UUID unidadeId) {
        return service.filaDaUnidade(unidadeId).stream().map(SolicitacaoResposta::de).toList();
    }

    @GetMapping("/unidades/{unidadeId}/solicitacoes/abertas")
    public List<SolicitacaoResposta> abertas(@PathVariable UUID unidadeId) {
        return service.abertasDaOrigem(unidadeId).stream().map(SolicitacaoResposta::de).toList();
    }

    @GetMapping("/solicitacoes/{solicitacaoId}")
    public SolicitacaoResposta consultar(@PathVariable UUID solicitacaoId) {
        return SolicitacaoResposta.de(service.consultarCompleta(solicitacaoId));
    }

    @GetMapping("/solicitacoes/{solicitacaoId}/trilha")
    public List<TrilhaResposta> trilha(@PathVariable UUID solicitacaoId) {
        return service.trilha(solicitacaoId).stream()
                .map(t -> new TrilhaResposta(t.acao(), t.etapa(), t.unidadeId(), t.parecer(), t.criadoEm()))
                .toList();
    }

    public record ParecerRequisicao(@Size(max = 500) String parecer) {
    }

    @PostMapping("/solicitacoes/{solicitacaoId}/aprovacao")
    public SolicitacaoResposta aprovar(@PathVariable UUID solicitacaoId,
                                       @RequestBody(required = false) ParecerRequisicao req) {
        return SolicitacaoResposta.de(service.aprovar(solicitacaoId, req == null ? null : req.parecer()));
    }

    public record ParecerObrigatorioRequisicao(@NotBlank @Size(max = 500) String parecer) {
    }

    @PostMapping("/solicitacoes/{solicitacaoId}/devolucao")
    public SolicitacaoResposta devolver(@PathVariable UUID solicitacaoId,
                                        @Valid @RequestBody ParecerObrigatorioRequisicao req) {
        return SolicitacaoResposta.de(service.devolver(solicitacaoId, req.parecer()));
    }

    @PostMapping("/solicitacoes/{solicitacaoId}/recusa")
    public SolicitacaoResposta recusar(@PathVariable UUID solicitacaoId,
                                       @Valid @RequestBody ParecerObrigatorioRequisicao req) {
        return SolicitacaoResposta.de(service.recusar(solicitacaoId, req.parecer()));
    }

    @PostMapping("/solicitacoes/{solicitacaoId}/cancelamento")
    public SolicitacaoResposta cancelar(@PathVariable UUID solicitacaoId) {
        return SolicitacaoResposta.de(service.cancelar(solicitacaoId));
    }
}
