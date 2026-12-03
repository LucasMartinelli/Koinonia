package org.koinonia.grupos.internal.app;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.grupos.api.NotificacaoRespostaEscalaPayload;
import org.koinonia.grupos.internal.domain.Atribuicao;
import org.koinonia.grupos.internal.domain.AtribuicaoRepository;
import org.koinonia.grupos.internal.domain.Escala;
import org.koinonia.grupos.internal.domain.EscalaRepository;
import org.koinonia.grupos.internal.domain.Grupo;
import org.koinonia.grupos.internal.domain.GrupoRepository;
import org.koinonia.grupos.internal.domain.Participacao;
import org.koinonia.grupos.internal.domain.ParticipacaoRepository;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.Papel;
import org.koinonia.identidade.api.ContaAutenticada;
import org.koinonia.nucleocomum.api.AgendadorDeJobs;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.koinonia.pessoas.api.PessoasOperacoes;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Casos de uso de escalas: montagem em rascunho, publicação e resposta do membro.
 * Resposta + auditoria + job de notificação gravam na mesma transação — o e-mail
 * pode falhar e ser retentado sem que a confirmação se perca.
 */
@Service
@Transactional
public class EscalasApplicationService {

    private final EscalaRepository escalaRepository;
    private final AtribuicaoRepository atribuicaoRepository;
    private final GrupoRepository grupoRepository;
    private final ParticipacaoRepository participacaoRepository;
    private final GruposApplicationService gruposService;
    private final EstruturaOperacoes estrutura;
    private final PessoasOperacoes pessoas;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;
    private final AgendadorDeJobs agendador;

    public EscalasApplicationService(EscalaRepository escalaRepository, AtribuicaoRepository atribuicaoRepository,
                                     GrupoRepository grupoRepository, ParticipacaoRepository participacaoRepository,
                                     GruposApplicationService gruposService, EstruturaOperacoes estrutura,
                                     PessoasOperacoes pessoas, Autorizacao autorizacao, Auditoria auditoria,
                                     AgendadorDeJobs agendador) {
        this.escalaRepository = escalaRepository;
        this.atribuicaoRepository = atribuicaoRepository;
        this.grupoRepository = grupoRepository;
        this.participacaoRepository = participacaoRepository;
        this.gruposService = gruposService;
        this.estrutura = estrutura;
        this.pessoas = pessoas;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
        this.agendador = agendador;
    }

    public Escala criarEscala(UUID grupoId, String titulo, Instant inicioEm, Instant fimEm,
                              List<NovaAtribuicao> atribuicoes) {
        Grupo grupo = grupoRepository.findById(grupoId)
                .orElseThrow(() -> ErroDominio.naoEncontrado("Grupo não encontrado"));
        gruposService.exigirGestorDoGrupo(grupo);
        if (atribuicoes == null || atribuicoes.isEmpty()) {
            throw ErroDominio.validacao("A escala precisa de ao menos uma atribuição");
        }

        Escala escala = escalaRepository.save(new Escala(grupoId, titulo, inicioEm, fimEm));
        for (NovaAtribuicao item : atribuicoes) {
            Participacao participacao = participacaoRepository.findById(item.participacaoId())
                    .orElseThrow(() -> ErroDominio.validacao("Participação inexistente: " + item.participacaoId()));
            if (!participacao.getGrupoId().equals(grupoId)) {
                throw ErroDominio.validacao("Participação não pertence ao grupo da escala");
            }
            if (!participacao.vigenteEm(java.time.LocalDate.now())) {
                throw ErroDominio.validacao("Participação sem vigência ativa não pode ser escalada");
            }
            atribuicaoRepository.save(new Atribuicao(escala.getId(), participacao.getId(), item.funcao()));
        }

        var unidade = estrutura.consultarUnidade(grupo.getUnidadeId());
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), grupo.getUnidadeId(), null),
                "ESCALA_CRIADA", "escala", escala.getId(), ResultadoAuditoria.SUCESSO);
        return escala;
    }

    public Escala publicar(UUID escalaId) {
        Escala escala = escalaRepository.findById(escalaId)
                .orElseThrow(() -> ErroDominio.naoEncontrado("Escala não encontrada"));
        Grupo grupo = grupoRepository.findById(escala.getGrupoId()).orElseThrow();
        gruposService.exigirGestorDoGrupo(grupo);
        if (atribuicaoRepository.findByEscalaId(escalaId).isEmpty()) {
            throw ErroDominio.validacao("Não é possível publicar escala sem atribuições");
        }
        escala.publicar();

        var unidade = estrutura.consultarUnidade(grupo.getUnidadeId());
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), grupo.getUnidadeId(), null),
                "ESCALA_PUBLICADA", "escala", escala.getId(), ResultadoAuditoria.SUCESSO);
        return escala;
    }

    /**
     * Resposta do próprio membro à sua atribuição. Idempotente: repetir a mesma
     * resposta devolve o estado atual sem efeito colateral — nem nova auditoria,
     * nem novo job. Resposta diferente da registrada é conflito.
     */
    public RespostaResultado responder(UUID escalaId, UUID atribuicaoId, String resposta) {
        ContaAutenticada conta = autorizacao.contaAtual();
        if (conta.pessoaId() == null) {
            throw ErroDominio.naoAutorizado("A conta não está vinculada a uma pessoa cadastrada");
        }
        Atribuicao atribuicao = atribuicaoRepository.findById(atribuicaoId)
                .orElseThrow(() -> ErroDominio.naoEncontrado("Atribuição não encontrada"));
        if (!atribuicao.getEscalaId().equals(escalaId)) {
            throw ErroDominio.naoEncontrado("Atribuição não encontrada nesta escala");
        }
        Participacao participacao = participacaoRepository.findById(atribuicao.getParticipacaoId()).orElseThrow();
        if (!participacao.getPessoaId().equals(conta.pessoaId())) {
            throw ErroDominio.naoAutorizado("Somente o próprio membro responde à sua atribuição");
        }
        Escala escala = escalaRepository.findById(escalaId).orElseThrow();
        if (!Escala.PUBLICADA.equals(escala.getStatus())) {
            throw ErroDominio.conflito("Somente escalas publicadas aceitam resposta");
        }

        boolean mudou = atribuicao.responder(resposta);
        if (!mudou) {
            return new RespostaResultado(atribuicao.getId(), atribuicao.getResposta(), atribuicao.getRespondidoEm(),
                    false);
        }

        Grupo grupo = grupoRepository.findById(escala.getGrupoId()).orElseThrow();
        var unidade = estrutura.consultarUnidade(grupo.getUnidadeId());
        auditoria.registrar(conta.contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), grupo.getUnidadeId(), null),
                "RESPOSTA_ESCALA_REGISTRADA", "atribuicao", atribuicao.getId(), ResultadoAuditoria.SUCESSO);

        agendarNotificacaoLideres(grupo, escala, atribuicao, conta.pessoaId());
        return new RespostaResultado(atribuicao.getId(), atribuicao.getResposta(), atribuicao.getRespondidoEm(), true);
    }

    /**
     * O payload do e-mail é calculado aqui, dentro da transação autorizada — o
     * worker apenas envia, sem leitura de domínio. Um job por líder vigente com
     * e-mail cadastrado; a chave de idempotência torna o reagendamento um no-op.
     */
    private void agendarNotificacaoLideres(Grupo grupo, Escala escala, Atribuicao atribuicao, UUID membroPessoaId) {
        String nomeMembro = pessoas.consultar(membroPessoaId).nome();
        var lideres = participacaoRepository.findByGrupoIdAndFuncao(grupo.getId(), "LIDER").stream()
                .filter(p -> p.vigenteEm(java.time.LocalDate.now()))
                .toList();
        for (Participacao lider : lideres) {
            String email = pessoas.consultar(lider.getPessoaId()).email();
            if (email == null || email.isBlank()) {
                continue;
            }
            var payload = new NotificacaoRespostaEscalaPayload(email, nomeMembro, escala.getTitulo(),
                    atribuicao.getResposta());
            agendador.agendar(NotificacaoRespostaEscalaPayload.TIPO_JOB,
                    "resposta-atribuicao:" + atribuicao.getId() + ":lider:" + lider.getId(),
                    payload, Duration.ZERO);
        }
    }

    public record NovaAtribuicao(UUID participacaoId, String funcao) {
    }

    public record RespostaResultado(UUID atribuicaoId, String resposta, Instant respondidoEm, boolean registrada) {
    }

    // ---------- leituras compostas (controllers não tocam repositórios) ----------

    /** Escala com suas atribuições, autorizada no serviço — nunca no controller. */
    @Transactional(readOnly = true)
    public EscalaComAtribuicoes consultarComAtribuicoes(UUID escalaId) {
        Escala escala = escalaRepository.findById(escalaId)
                .orElseThrow(() -> ErroDominio.naoEncontrado("Escala não encontrada"));
        Grupo grupo = grupoRepository.findById(escala.getGrupoId()).orElseThrow();
        autorizacao.exigirPapel(grupo.getUnidadeId(), Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE,
                Papel.LIDER);
        return new EscalaComAtribuicoes(escala, atribuicaoRepository.findByEscalaId(escalaId));
    }

    @Transactional(readOnly = true)
    public List<EscalaComAtribuicoes> listarDoGrupoComAtribuicoes(UUID grupoId) {
        Grupo grupo = grupoRepository.findById(grupoId)
                .orElseThrow(() -> ErroDominio.naoEncontrado("Grupo não encontrado"));
        autorizacao.exigirPapel(grupo.getUnidadeId(), Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE,
                Papel.LIDER);
        return escalaRepository.findByGrupoIdOrderByInicioEm(grupoId).stream()
                .map(e -> new EscalaComAtribuicoes(e, atribuicaoRepository.findByEscalaId(e.getId())))
                .toList();
    }


    /**
     * Projeção /me/escalas: exatamente o que o app renderiza — composição interna do
     * módulo, autorizada pelo contexto ambiente. Itens de escalas não publicadas
     * não vazam para o membro.
     */
    @Transactional(readOnly = true)
    public List<MinhaAtribuicao> minhasEscalas() {
        var conta = autorizacao.contaAtual();
        if (conta.pessoaId() == null) {
            return List.of();
        }
        var resultado = new java.util.ArrayList<MinhaAtribuicao>();
        for (Atribuicao atribuicao : atribuicaoRepository.findByPessoaId(conta.pessoaId())) {
            var escala = escalaRepository.findById(atribuicao.getEscalaId()).orElse(null);
            if (escala == null || !Escala.PUBLICADA.equals(escala.getStatus())) {
                continue;
            }
            String grupoNome = grupoRepository.findById(escala.getGrupoId()).map(Grupo::getNome).orElse("");
            resultado.add(new MinhaAtribuicao(atribuicao.getId(), escala.getId(), escala.getTitulo(), grupoNome,
                    escala.getInicioEm(), escala.getFimEm(), atribuicao.getFuncao(), atribuicao.getResposta(),
                    atribuicao.getVersao()));
        }
        return resultado;
    }

    public record MinhaAtribuicao(UUID atribuicaoId, UUID escalaId, String escalaTitulo, String grupoNome,
                                  java.time.Instant inicioEm, java.time.Instant fimEm, String funcao,
                                  String resposta, long versao) {
    }

    public record EscalaComAtribuicoes(Escala escala, List<Atribuicao> atribuicoes) {
    }
}
