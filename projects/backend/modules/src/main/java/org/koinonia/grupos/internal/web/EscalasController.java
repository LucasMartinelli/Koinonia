package org.koinonia.grupos.internal.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.koinonia.grupos.internal.app.EscalasApplicationService;
import org.koinonia.grupos.internal.app.EscalasApplicationService.NovaAtribuicao;
import org.koinonia.grupos.internal.domain.Atribuicao;
import org.koinonia.grupos.internal.domain.AtribuicaoRepository;
import org.koinonia.grupos.internal.domain.Escala;
import org.koinonia.grupos.internal.domain.EscalaRepository;
import org.koinonia.grupos.internal.domain.Grupo;
import org.koinonia.grupos.internal.domain.GrupoRepository;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.Papel;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class EscalasController {

    private final EscalasApplicationService escalasService;
    private final EscalaRepository escalaRepository;
    private final AtribuicaoRepository atribuicaoRepository;
    private final GrupoRepository grupoRepository;
    private final Autorizacao autorizacao;

    public EscalasController(EscalasApplicationService escalasService, EscalaRepository escalaRepository,
                             AtribuicaoRepository atribuicaoRepository, GrupoRepository grupoRepository,
                             Autorizacao autorizacao) {
        this.escalasService = escalasService;
        this.escalaRepository = escalaRepository;
        this.atribuicaoRepository = atribuicaoRepository;
        this.grupoRepository = grupoRepository;
        this.autorizacao = autorizacao;
    }

    @PostMapping("/escalas")
    @ResponseStatus(HttpStatus.CREATED)
    public EscalaResposta criar(@Valid @RequestBody CriarEscalaRequisicao requisicao) {
        var atribuicoes = requisicao.atribuicoes().stream()
                .map(a -> new NovaAtribuicao(a.participacaoId(), a.funcao()))
                .toList();
        Escala escala = escalasService.criarEscala(requisicao.grupoId(), requisicao.titulo(), requisicao.inicioEm(),
                requisicao.fimEm(), atribuicoes);
        return EscalaResposta.de(escala, atribuicaoRepository.findByEscalaId(escala.getId()));
    }

    @PostMapping("/escalas/{id}/publicar")
    public EscalaResposta publicar(@PathVariable UUID id) {
        Escala escala = escalasService.publicar(id);
        return EscalaResposta.de(escala, atribuicaoRepository.findByEscalaId(escala.getId()));
    }

    @GetMapping("/escalas/{id}")
    public EscalaResposta consultar(@PathVariable UUID id) {
        Escala escala = escalaRepository.findById(id)
                .orElseThrow(() -> ErroDominio.naoEncontrado("Escala não encontrada"));
        Grupo grupo = grupoRepository.findById(escala.getGrupoId()).orElseThrow();
        autorizacao.exigirPapel(grupo.getUnidadeId(), Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE,
                Papel.LIDER);
        return EscalaResposta.de(escala, atribuicaoRepository.findByEscalaId(id));
    }

    @GetMapping("/grupos/{grupoId}/escalas")
    public List<EscalaResposta> listarDoGrupo(@PathVariable UUID grupoId) {
        Grupo grupo = grupoRepository.findById(grupoId)
                .orElseThrow(() -> ErroDominio.naoEncontrado("Grupo não encontrado"));
        autorizacao.exigirPapel(grupo.getUnidadeId(), Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE,
                Papel.LIDER);
        return escalaRepository.findByGrupoIdOrderByInicioEm(grupoId).stream()
                .map(e -> EscalaResposta.de(e, atribuicaoRepository.findByEscalaId(e.getId())))
                .toList();
    }

    /**
     * Resposta do membro à atribuição. Idempotente por natureza: repetir a mesma
     * resposta devolve 200 com o estado atual e nenhum efeito colateral.
     */
    @PutMapping("/escalas/{escalaId}/atribuicoes/{atribuicaoId}/resposta")
    public RespostaEscalaResposta responder(@PathVariable UUID escalaId, @PathVariable UUID atribuicaoId,
                                            @Valid @RequestBody RespostaRequisicao requisicao) {
        var resultado = escalasService.responder(escalaId, atribuicaoId, requisicao.resposta());
        return new RespostaEscalaResposta(resultado.atribuicaoId(), resultado.resposta(), resultado.respondidoEm(),
                resultado.registrada());
    }

    public record CriarEscalaRequisicao(@NotNull UUID grupoId, @NotBlank String titulo, @NotNull Instant inicioEm,
                                        Instant fimEm, @NotEmpty List<AtribuicaoRequisicao> atribuicoes) {
    }

    public record AtribuicaoRequisicao(@NotNull UUID participacaoId, @NotBlank String funcao) {
    }

    public record RespostaRequisicao(@NotBlank String resposta) {
    }

    public record EscalaResposta(UUID id, UUID grupoId, String titulo, Instant inicioEm, Instant fimEm,
                                 String status, long versao, List<AtribuicaoResposta> atribuicoes) {
        static EscalaResposta de(Escala e, List<Atribuicao> atribuicoes) {
            return new EscalaResposta(e.getId(), e.getGrupoId(), e.getTitulo(), e.getInicioEm(), e.getFimEm(),
                    e.getStatus(), e.getVersao(), atribuicoes.stream().map(AtribuicaoResposta::de).toList());
        }
    }

    public record AtribuicaoResposta(UUID id, UUID participacaoId, String funcao, String resposta,
                                     Instant respondidoEm, long versao) {
        static AtribuicaoResposta de(Atribuicao a) {
            return new AtribuicaoResposta(a.getId(), a.getParticipacaoId(), a.getFuncao(), a.getResposta(),
                    a.getRespondidoEm(), a.getVersao());
        }
    }

    public record RespostaEscalaResposta(UUID atribuicaoId, String resposta, Instant respondidoEm,
                                         boolean registrada) {
    }
}
