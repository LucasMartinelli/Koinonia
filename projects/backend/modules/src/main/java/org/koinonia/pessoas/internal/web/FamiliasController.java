package org.koinonia.pessoas.internal.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.Papel;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.koinonia.pessoas.internal.app.FamiliaApplicationService;
import org.koinonia.pessoas.internal.app.FamiliaApplicationService.MembroFamilia;
import org.koinonia.pessoas.internal.domain.Familia;
import org.koinonia.pessoas.internal.domain.FamiliaMembroRepository;
import org.koinonia.pessoas.internal.domain.FamiliaRepository;
import org.koinonia.pessoas.internal.domain.ResponsavelLegalRepository;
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
public class FamiliasController {

    private final FamiliaApplicationService familiaService;
    private final FamiliaRepository familiaRepository;
    private final FamiliaMembroRepository membroRepository;
    private final ResponsavelLegalRepository responsavelRepository;
    private final Autorizacao autorizacao;

    public FamiliasController(FamiliaApplicationService familiaService, FamiliaRepository familiaRepository,
                              FamiliaMembroRepository membroRepository, ResponsavelLegalRepository responsavelRepository,
                              Autorizacao autorizacao) {
        this.familiaService = familiaService;
        this.familiaRepository = familiaRepository;
        this.membroRepository = membroRepository;
        this.responsavelRepository = responsavelRepository;
        this.autorizacao = autorizacao;
    }

    @PostMapping("/familias")
    @ResponseStatus(HttpStatus.CREATED)
    public FamiliaResposta criar(@Valid @RequestBody CriarFamiliaRequisicao requisicao) {
        var membros = requisicao.membros().stream()
                .map(m -> new MembroFamilia(m.pessoaId(), m.papel()))
                .toList();
        Familia familia = familiaService.criarFamilia(requisicao.unidadeId(), requisicao.nome(), membros);
        return FamiliaResposta.de(familia, membroRepository.findByFamiliaId(familia.getId()).size());
    }

    @PostMapping("/familias/{familiaId}/membros")
    @ResponseStatus(HttpStatus.CREATED)
    public void adicionarMembro(@PathVariable UUID familiaId,
                                @Valid @RequestBody MembroFamiliaRequisicao requisicao) {
        familiaService.adicionarMembro(familiaId, requisicao.pessoaId(), requisicao.papel());
    }

    @PostMapping("/pessoas/{dependenteId}/responsaveis")
    @ResponseStatus(HttpStatus.CREATED)
    public void registrarResponsavel(@PathVariable UUID dependenteId,
                                     @Valid @RequestBody ResponsavelRequisicao requisicao) {
        familiaService.registrarResponsavel(dependenteId, requisicao.responsavelId(), requisicao.tipo(),
                requisicao.inicioVigencia());
    }

    @GetMapping("/pessoas/{dependenteId}/responsaveis")
    public List<ResponsavelResposta> responsaveis(@PathVariable UUID dependenteId) {
        autorizacao.contaAtual();
        return responsavelRepository.findByDependenteId(dependenteId).stream()
                .map(r -> new ResponsavelResposta(r.getId(), r.getDependenteId(), r.getResponsavelId(), r.getTipo(),
                        r.getInicioVigencia(), r.getFimVigencia()))
                .toList();
    }

    public record CriarFamiliaRequisicao(@NotNull UUID unidadeId, @NotBlank String nome,
                                         @NotEmpty List<MembroFamiliaRequisicao> membros) {
    }

    public record MembroFamiliaRequisicao(@NotNull UUID pessoaId, @NotBlank String papel) {
    }

    public record ResponsavelRequisicao(@NotNull UUID responsavelId, @NotBlank String tipo,
                                        @NotNull LocalDate inicioVigencia) {
    }

    public record FamiliaResposta(UUID id, String nome, int totalMembros) {
        static FamiliaResposta de(Familia f, int totalMembros) {
            return new FamiliaResposta(f.getId(), f.getNome(), totalMembros);
        }
    }

    public record ResponsavelResposta(UUID id, UUID dependenteId, UUID responsavelId, String tipo,
                                      LocalDate inicioVigencia, LocalDate fimVigencia) {
    }
}
