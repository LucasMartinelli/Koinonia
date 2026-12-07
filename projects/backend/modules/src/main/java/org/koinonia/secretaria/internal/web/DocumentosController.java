package org.koinonia.secretaria.internal.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.koinonia.secretaria.internal.app.DocumentosApplicationService;
import org.koinonia.secretaria.internal.domain.Documento;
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
public class DocumentosController {

    private final DocumentosApplicationService service;

    public DocumentosController(DocumentosApplicationService service) {
        this.service = service;
    }

    public record EmissaoRequisicao(@NotBlank @Size(max = 40) String tipo,
                                    @NotNull UUID pessoaId,
                                    @Size(max = 500) String referencia,
                                    UUID solicitacaoId) {
    }

    public record DocumentoResposta(UUID id, String tipo, String numeroFormatado, int via, String status,
                                    UUID pessoaId, UUID unidadeId, UUID solicitacaoId, UUID documentoOrigemId,
                                    String referencia, Instant emitidoEm, LocalDate validoAte) {
        static DocumentoResposta de(Documento d) {
            return new DocumentoResposta(d.getId(), d.getTipo(), d.getNumeroFormatado(), d.getVia(), d.getStatus(),
                    d.getPessoaId(), d.getUnidadeId(), d.getSolicitacaoId(), d.getDocumentoOrigemId(),
                    d.getReferencia(), d.getEmitidoEm(), d.getValidoAte());
        }
    }

    @PostMapping("/unidades/{unidadeId}/documentos")
    @ResponseStatus(HttpStatus.CREATED)
    public DocumentoResposta emitir(@PathVariable UUID unidadeId, @Valid @RequestBody EmissaoRequisicao req) {
        return DocumentoResposta.de(service.emitir(req.tipo(), req.pessoaId(), unidadeId, req.referencia(),
                req.solicitacaoId()));
    }

    @PostMapping("/documentos/{documentoId}/segunda-via")
    @ResponseStatus(HttpStatus.CREATED)
    public DocumentoResposta segundaVia(@PathVariable UUID documentoId) {
        return DocumentoResposta.de(service.segundaVia(documentoId));
    }

    @GetMapping("/unidades/{unidadeId}/documentos")
    public List<DocumentoResposta> daUnidade(@PathVariable UUID unidadeId) {
        return service.documentosDaUnidade(unidadeId).stream().map(DocumentoResposta::de).toList();
    }

    @GetMapping("/unidades/{unidadeId}/pessoas/{pessoaId}/documentos")
    public List<DocumentoResposta> daPessoa(@PathVariable UUID unidadeId, @PathVariable UUID pessoaId) {
        return service.documentosDaPessoa(pessoaId, unidadeId).stream().map(DocumentoResposta::de).toList();
    }
}
