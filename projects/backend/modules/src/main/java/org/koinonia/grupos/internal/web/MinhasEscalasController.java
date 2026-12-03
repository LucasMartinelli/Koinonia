package org.koinonia.grupos.internal.web;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.koinonia.grupos.internal.domain.Atribuicao;
import org.koinonia.grupos.internal.domain.AtribuicaoRepository;
import org.koinonia.grupos.internal.domain.Escala;
import org.koinonia.grupos.internal.domain.EscalaRepository;
import org.koinonia.grupos.internal.domain.GrupoRepository;
import org.koinonia.grupos.internal.domain.Participacao;
import org.koinonia.grupos.internal.domain.ParticipacaoRepository;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.ContaAutenticada;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Projeção por caso de uso da superfície /me: devolve exatamente o que o app
 * renderiza na lista "minhas escalas" — payload diferente da visão de gestão
 * sem precisar de backend separado.
 */
@RestController
@RequestMapping("/api/v1/me")
public class MinhasEscalasController {

    private final AtribuicaoRepository atribuicaoRepository;
    private final EscalaRepository escalaRepository;
    private final ParticipacaoRepository participacaoRepository;
    private final GrupoRepository grupoRepository;
    private final Autorizacao autorizacao;

    public MinhasEscalasController(AtribuicaoRepository atribuicaoRepository, EscalaRepository escalaRepository,
                                   ParticipacaoRepository participacaoRepository, GrupoRepository grupoRepository,
                                   Autorizacao autorizacao) {
        this.atribuicaoRepository = atribuicaoRepository;
        this.escalaRepository = escalaRepository;
        this.participacaoRepository = participacaoRepository;
        this.grupoRepository = grupoRepository;
        this.autorizacao = autorizacao;
    }

    @GetMapping("/escalas")
    public List<MinhaAtribuicaoResposta> minhasEscalas() {
        ContaAutenticada conta = autorizacao.contaAtual();
        if (conta.pessoaId() == null) {
            return List.of();
        }
        return atribuicaoRepository.findByPessoaId(conta.pessoaId()).stream()
                .map(this::paraResposta)
                .filter(item -> item != null && "PUBLICADA".equals(item.escalaStatus()))
                .toList();
    }

    private MinhaAtribuicaoResposta paraResposta(Atribuicao atribuicao) {
        return escalaRepository.findById(atribuicao.getEscalaId()).map(escala -> {
            Participacao participacao = participacaoRepository.findById(atribuicao.getParticipacaoId()).orElse(null);
            String grupoNome = grupoRepository.findById(escala.getGrupoId()).map(g -> g.getNome()).orElse("");
            return new MinhaAtribuicaoResposta(atribuicao.getId(), escala.getId(), escala.getTitulo(), grupoNome,
                    escala.getInicioEm(), escala.getFimEm(), escala.getStatus(), atribuicao.getFuncao(),
                    atribuicao.getResposta(), atribuicao.getVersao());
        }).orElse(null);
    }

    public record MinhaAtribuicaoResposta(UUID atribuicaoId, UUID escalaId, String escalaTitulo, String grupoNome,
                                          Instant inicioEm, Instant fimEm, String escalaStatus, String funcao,
                                          String resposta, long versao) {
    }
}
