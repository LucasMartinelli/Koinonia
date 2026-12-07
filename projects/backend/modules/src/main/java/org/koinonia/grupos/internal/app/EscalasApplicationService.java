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
import org.koinonia.identidade.api.ContaAutenticada;
import org.koinonia.nomeacoes.api.NomeacoesOperacoes;
import org.koinonia.nucleocomum.api.AgendadorDeJobs;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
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
    private final NomeacoesOperacoes nomeacoes;

    public EscalasApplicationService(EscalaRepository escalaRepository, AtribuicaoRepository atribuicaoRepository,
                                     GrupoRepository grupoRepository, ParticipacaoRepository participacaoRepository,
                                     GruposApplicationService gruposService, EstruturaOperacoes estrutura,
                                     PessoasOperacoes pessoas, Autorizacao autorizacao, Auditoria auditoria,
                                     AgendadorDeJobs agendador, NomeacoesOperacoes nomeacoes) {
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
        this.nomeacoes = nomeacoes;
    }

    public Escala criarEscala(UUID grupoId, String titulo, Instant inicioEm, Instant fimEm,
                              List<NovaAtribuicao> atribuicoes) {
        Grupo grupo = grupoRepository.findById(grupoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.GRUPO_NAO_ENCONTRADO));
        gruposService.exigirGestorDeEscalasDoGrupo(grupo);
        if (atribuicoes == null || atribuicoes.isEmpty()) {
            throw ErroDominio.de(CodigoErro.ESCALA_SEM_ATRIBUICOES);
        }

        // participações resolvidas em lote e atribuições gravadas de uma vez —
        // montar escala não pode custar duas consultas por linha de atribuição
        var participacaoIds = atribuicoes.stream().map(NovaAtribuicao::participacaoId).distinct().toList();
        if (participacaoIds.size() != atribuicoes.size()) {
            throw ErroDominio.validacao("participacaoId", "participação repetida na mesma escala");
        }
        var participacoesPorId = new java.util.HashMap<UUID, Participacao>();
        participacaoRepository.findAllById(participacaoIds).forEach(p -> participacoesPorId.put(p.getId(), p));

        Escala escala = escalaRepository.save(new Escala(grupoId, titulo, inicioEm, fimEm));
        var novasAtribuicoes = new java.util.ArrayList<Atribuicao>();
        for (NovaAtribuicao item : atribuicoes) {
            Participacao participacao = participacoesPorId.get(item.participacaoId());
            if (participacao == null) {
                throw ErroDominio.validacao("participacaoId", "participação não encontrada")
                        .comDetalhe("participacaoId", item.participacaoId());
            }
            if (!participacao.getGrupoId().equals(grupoId)) {
                throw ErroDominio.validacao("participacaoId", "participação não pertence ao grupo da escala");
            }
            if (!participacao.vigenteEm(java.time.LocalDate.now())) {
                throw ErroDominio.validacao("participacaoId", "participação sem vigência ativa não pode ser escalada");
            }
            novasAtribuicoes.add(new Atribuicao(escala.getId(), participacao.getId(), item.funcao()));
        }
        atribuicaoRepository.saveAll(novasAtribuicoes);

        var unidade = estrutura.consultarUnidade(grupo.getUnidadeId());
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), grupo.getUnidadeId(), null),
                "ESCALA_CRIADA", "escala", escala.getId(), ResultadoAuditoria.SUCESSO);
        return escala;
    }

    public Escala publicar(UUID escalaId) {
        Escala escala = escalaRepository.findById(escalaId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.ESCALA_NAO_ENCONTRADA));
        Grupo grupo = grupoRepository.findById(escala.getGrupoId()).orElseThrow();
        gruposService.exigirGestorDeEscalasDoGrupo(grupo);
        if (atribuicaoRepository.findByEscalaId(escalaId).isEmpty()) {
            throw ErroDominio.de(CodigoErro.ESCALA_SEM_ATRIBUICOES);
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
            throw ErroDominio.de(CodigoErro.CONTA_SEM_PESSOA);
        }
        Atribuicao atribuicao = atribuicaoRepository.findById(atribuicaoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.ATRIBUICAO_NAO_ENCONTRADA));
        if (!atribuicao.getEscalaId().equals(escalaId)) {
            throw ErroDominio.de(CodigoErro.ATRIBUICAO_NAO_ENCONTRADA);
        }
        Participacao participacao = participacaoRepository.findById(atribuicao.getParticipacaoId()).orElseThrow();
        if (!participacao.getPessoaId().equals(conta.pessoaId())) {
            throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO, "Somente o próprio membro responde à sua atribuição");
        }
        Escala escala = escalaRepository.findById(escalaId).orElseThrow();
        if (!Escala.PUBLICADA.equals(escala.getStatus())) {
            throw ErroDominio.de(CodigoErro.ESCALA_NAO_PUBLICADA);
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
        var lideres = nomeacoes.nomeacoesVigentesDoColetivo(grupo.getId()).stream()
                .filter(n -> "LIDER_COLETIVO".equals(n.tipo()) || "REGENTE_COLETIVO".equals(n.tipo()))
                .toList();
        // membro + líderes resolvidos numa única consulta — nunca um round trip por líder
        var pessoaIds = new java.util.ArrayList<>(lideres.stream().map(NomeacoesOperacoes.NomeacaoInfo::pessoaId).toList());
        pessoaIds.add(membroPessoaId);
        var pessoasPorId = new java.util.HashMap<UUID, PessoasOperacoes.PessoaInfo>();
        pessoas.consultarPorIds(pessoaIds).forEach(info -> pessoasPorId.put(info.id(), info));
        String nomeMembro = pessoasPorId.containsKey(membroPessoaId) ? pessoasPorId.get(membroPessoaId).nome() : "";
        for (var lider : lideres) {
            var info = pessoasPorId.get(lider.pessoaId());
            String email = info == null ? null : info.email();
            if (email == null || email.isBlank()) {
                continue;
            }
            var payload = new NotificacaoRespostaEscalaPayload(email, nomeMembro, escala.getTitulo(),
                    atribuicao.getResposta());
            agendador.agendar(NotificacaoRespostaEscalaPayload.TIPO_JOB,
                    "resposta-atribuicao:" + atribuicao.getId() + ":lider:" + lider.id(),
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
                .orElseThrow(() -> ErroDominio.de(CodigoErro.ESCALA_NAO_ENCONTRADA));
        Grupo grupo = grupoRepository.findById(escala.getGrupoId()).orElseThrow();
        gruposService.exigirLeituraDoGrupo(grupo);
        return new EscalaComAtribuicoes(escala, atribuicaoRepository.findByEscalaId(escalaId));
    }

    @Transactional(readOnly = true)
    public List<EscalaComAtribuicoes> listarDoGrupoComAtribuicoes(UUID grupoId) {
        Grupo grupo = grupoRepository.findById(grupoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.GRUPO_NAO_ENCONTRADO));
        gruposService.exigirLeituraDoGrupo(grupo);
        var escalas = escalaRepository.findByGrupoIdOrderByInicioEm(grupoId);
        if (escalas.isEmpty()) {
            return List.of();
        }
        // atribuições de todas as escalas em uma consulta, agrupadas em memória — sem N+1
        var porEscala = atribuicaoRepository.findByEscalaIdIn(escalas.stream().map(Escala::getId).toList())
                .stream().collect(java.util.stream.Collectors.groupingBy(Atribuicao::getEscalaId));
        return escalas.stream()
                .map(e -> new EscalaComAtribuicoes(e, porEscala.getOrDefault(e.getId(), List.of())))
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
        // escalas e grupos resolvidos em lote — nunca uma consulta por atribuição
        var atribuicoes = atribuicaoRepository.findByPessoaId(conta.pessoaId());
        if (atribuicoes.isEmpty()) {
            return List.of();
        }
        var escalaIds = atribuicoes.stream().map(Atribuicao::getEscalaId).distinct().toList();
        var escalasPorId = new java.util.HashMap<UUID, Escala>();
        escalaRepository.findAllById(escalaIds).forEach(e -> escalasPorId.put(e.getId(), e));
        var grupoIds = escalasPorId.values().stream().map(Escala::getGrupoId).distinct().toList();
        var nomesPorGrupo = new java.util.HashMap<UUID, String>();
        grupoRepository.findAllById(grupoIds).forEach(g -> nomesPorGrupo.put(g.getId(), g.getNome()));
        var resultado = new java.util.ArrayList<MinhaAtribuicao>();
        for (Atribuicao atribuicao : atribuicoes) {
            var escala = escalasPorId.get(atribuicao.getEscalaId());
            if (escala == null || !Escala.PUBLICADA.equals(escala.getStatus())) {
                continue;
            }
            resultado.add(new MinhaAtribuicao(atribuicao.getId(), escala.getId(), escala.getTitulo(),
                    nomesPorGrupo.getOrDefault(escala.getGrupoId(), ""),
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
