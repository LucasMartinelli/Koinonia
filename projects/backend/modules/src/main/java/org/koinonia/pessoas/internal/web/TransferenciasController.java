package org.koinonia.pessoas.internal.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.UUID;
import org.koinonia.pessoas.internal.app.TransferenciaApplicationService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class TransferenciasController {

    private final TransferenciaApplicationService transferenciaService;

    public TransferenciasController(TransferenciaApplicationService transferenciaService) {
        this.transferenciaService = transferenciaService;
    }

    @PostMapping("/pessoas/{pessoaId}/transferencias")
    @ResponseStatus(HttpStatus.CREATED)
    public TransferenciaResposta transferir(@PathVariable UUID pessoaId,
                                            @Valid @RequestBody TransferenciaRequisicao requisicao) {
        var vinculo = transferenciaService.transferir(pessoaId, requisicao.unidadeOrigemId(),
                requisicao.unidadeDestinoId(), requisicao.categoria(), requisicao.inicioVigencia());
        return new TransferenciaResposta(vinculo.getId(), vinculo.getPessoaId(), vinculo.getUnidadeId(),
                vinculo.getCategoria(), vinculo.getInicioVigencia());
    }

    @PostMapping("/vinculos/{vinculoId}/encerramento")
    public void encerrar(@PathVariable UUID vinculoId,
                         @Valid @RequestBody EncerramentoRequisicao requisicao) {
        transferenciaService.encerrarVinculo(vinculoId, requisicao.fimVigencia());
    }

    public record TransferenciaRequisicao(@NotNull UUID unidadeOrigemId, @NotNull UUID unidadeDestinoId,
                                          @NotBlank @Size(max = 60) String categoria,
                                          @NotNull LocalDate inicioVigencia) {
    }

    public record EncerramentoRequisicao(@NotNull LocalDate fimVigencia) {
    }

    public record TransferenciaResposta(UUID vinculoId, UUID pessoaId, UUID unidadeId, String categoria,
                                        LocalDate inicioVigencia) {
    }
}
