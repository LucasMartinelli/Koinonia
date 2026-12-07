package org.koinonia.relatorios.internal.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.koinonia.relatorios.internal.app.RelatoriosApplicationService;
import org.koinonia.relatorios.internal.domain.RelatorioEmitido;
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
public class RelatoriosController {

    private final RelatoriosApplicationService service;

    public RelatoriosController(RelatoriosApplicationService service) {
        this.service = service;
    }

    public record RelatorioResposta(UUID id, String tipo, UUID unidadeId, String competencia, String status,
                                    Instant emitidoEm, String motivoDevolucao) {
        static RelatorioResposta de(RelatorioEmitido r) {
            return new RelatorioResposta(r.getId(), r.getTipo(), r.getUnidadeId(), r.getCompetencia(), r.getStatus(),
                    r.getEmitidoEm(), r.getMotivoDevolucao());
        }
    }

    public record EmissaoRequisicao(@NotBlank @Size(max = 40) String tipo, @Size(max = 500) String parametros,
                                    @Size(max = 20) String competencia) {
    }

    @PostMapping("/unidades/{unidadeId}/relatorios")
    @ResponseStatus(HttpStatus.CREATED)
    public RelatorioResposta emitir(@PathVariable UUID unidadeId, @Valid @RequestBody EmissaoRequisicao req) {
        return RelatorioResposta.de(service.emitir(unidadeId, req.tipo(), req.parametros(), req.competencia()));
    }

    @GetMapping("/unidades/{unidadeId}/relatorios")
    public List<RelatorioResposta> daUnidade(@PathVariable UUID unidadeId) {
        return service.daUnidade(unidadeId).stream().map(RelatorioResposta::de).toList();
    }

    @GetMapping("/unidades/{unidadeId}/relatorios/cobertura")
    public List<RelatorioResposta> cobertura(@PathVariable UUID unidadeId) {
        return service.coberturaDaSubarvore(unidadeId).stream().map(RelatorioResposta::de).toList();
    }

    @PostMapping("/relatorios/{relatorioId}/envio")
    public RelatorioResposta enviar(@PathVariable UUID relatorioId) {
        return RelatorioResposta.de(service.enviar(relatorioId));
    }

    @PostMapping("/relatorios/{relatorioId}/conferencia")
    public RelatorioResposta conferencia(@PathVariable UUID relatorioId) {
        return RelatorioResposta.de(service.iniciarConferencia(relatorioId));
    }

    @PostMapping("/relatorios/{relatorioId}/recebimento")
    public RelatorioResposta receber(@PathVariable UUID relatorioId) {
        return RelatorioResposta.de(service.receber(relatorioId));
    }

    public record MotivoRequisicao(@NotBlank @Size(max = 500) String motivo) {
    }

    @PostMapping("/relatorios/{relatorioId}/devolucao")
    public RelatorioResposta devolver(@PathVariable UUID relatorioId, @Valid @RequestBody MotivoRequisicao req) {
        return RelatorioResposta.de(service.devolver(relatorioId, req.motivo()));
    }

    @PostMapping("/relatorios/{relatorioId}/reemissao")
    public RelatorioResposta reemitir(@PathVariable UUID relatorioId) {
        return RelatorioResposta.de(service.reemitir(relatorioId));
    }
}
