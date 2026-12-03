package org.koinonia.grupos.internal.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.koinonia.grupos.internal.app.GruposApplicationService;
import org.koinonia.grupos.internal.domain.Grupo;
import org.koinonia.grupos.internal.domain.GrupoRepository;
import org.koinonia.grupos.internal.domain.Participacao;
import org.koinonia.grupos.internal.domain.ParticipacaoRepository;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.Papel;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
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
public class GruposController {

    private final GruposApplicationService gruposService;
    private final GrupoRepository grupoRepository;
    private final ParticipacaoRepository participacaoRepository;
    private final Autorizacao autorizacao;

    public GruposController(GruposApplicationService gruposService, GrupoRepository grupoRepository,
                            ParticipacaoRepository participacaoRepository, Autorizacao autorizacao) {
        this.gruposService = gruposService;
        this.grupoRepository = grupoRepository;
        this.participacaoRepository = participacaoRepository;
        this.autorizacao = autorizacao;
    }

    @PostMapping("/grupos")
    @ResponseStatus(HttpStatus.CREATED)
    public GrupoResposta criar(@Valid @RequestBody CriarGrupoRequisicao requisicao) {
        Grupo grupo = gruposService.criarGrupo(requisicao.unidadeId(), requisicao.tipo(), requisicao.nome());
        return GrupoResposta.de(grupo);
    }

    @GetMapping("/unidades/{unidadeId}/grupos")
    public List<GrupoResposta> listarDaUnidade(@PathVariable UUID unidadeId) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE, Papel.LIDER);
        return grupoRepository.findByUnidadeIdOrderByNome(unidadeId).stream().map(GrupoResposta::de).toList();
    }

    @PostMapping("/grupos/{grupoId}/participacoes")
    @ResponseStatus(HttpStatus.CREATED)
    public ParticipacaoResposta adicionarParticipacao(@PathVariable UUID grupoId,
                                                      @Valid @RequestBody NovaParticipacaoRequisicao requisicao) {
        Participacao participacao = gruposService.adicionarParticipacao(grupoId, requisicao.pessoaId(),
                requisicao.funcao(), requisicao.inicioVigencia());
        return ParticipacaoResposta.de(participacao);
    }

    @GetMapping("/grupos/{grupoId}/participacoes")
    public List<ParticipacaoResposta> participacoes(@PathVariable UUID grupoId) {
        Grupo grupo = grupoRepository.findById(grupoId)
                .orElseThrow(() -> ErroDominio.naoEncontrado("Grupo não encontrado"));
        autorizacao.exigirPapel(grupo.getUnidadeId(), Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE,
                Papel.LIDER);
        return participacaoRepository.findByGrupoId(grupoId).stream().map(ParticipacaoResposta::de).toList();
    }

    public record CriarGrupoRequisicao(@NotNull UUID unidadeId, @NotBlank String tipo, @NotBlank String nome) {
    }

    public record NovaParticipacaoRequisicao(@NotNull UUID pessoaId, @NotBlank String funcao,
                                             @NotNull LocalDate inicioVigencia) {
    }

    public record GrupoResposta(UUID id, UUID unidadeId, String tipo, String nome) {
        static GrupoResposta de(Grupo g) {
            return new GrupoResposta(g.getId(), g.getUnidadeId(), g.getTipo(), g.getNome());
        }
    }

    public record ParticipacaoResposta(UUID id, UUID grupoId, UUID pessoaId, String funcao,
                                       LocalDate inicioVigencia, LocalDate fimVigencia) {
        static ParticipacaoResposta de(Participacao p) {
            return new ParticipacaoResposta(p.getId(), p.getGrupoId(), p.getPessoaId(), p.getFuncao(),
                    p.getInicioVigencia(), p.getFimVigencia());
        }
    }
}
