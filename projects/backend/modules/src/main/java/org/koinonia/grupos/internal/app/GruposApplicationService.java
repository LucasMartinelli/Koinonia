package org.koinonia.grupos.internal.app;

import java.util.List;
import java.util.Set;

import java.time.LocalDate;
import java.util.UUID;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.ContaAutenticada;
import org.koinonia.identidade.api.Papel;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.koinonia.grupos.internal.domain.Grupo;
import org.koinonia.grupos.internal.domain.GrupoRepository;
import org.koinonia.grupos.internal.domain.Participacao;
import org.koinonia.grupos.internal.domain.ParticipacaoRepository;
import org.koinonia.pessoas.api.PessoasOperacoes;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class GruposApplicationService {

    private final GrupoRepository grupoRepository;
    private final ParticipacaoRepository participacaoRepository;
    private final EstruturaOperacoes estrutura;
    private final PessoasOperacoes pessoas;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;

    public GruposApplicationService(GrupoRepository grupoRepository, ParticipacaoRepository participacaoRepository,
                                    EstruturaOperacoes estrutura, PessoasOperacoes pessoas, Autorizacao autorizacao,
                                    Auditoria auditoria) {
        this.grupoRepository = grupoRepository;
        this.participacaoRepository = participacaoRepository;
        this.estrutura = estrutura;
        this.pessoas = pessoas;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
    }

    public Grupo criarGrupo(UUID unidadeId, String tipo, String nome) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO);
        if (tipo == null || tipo.isBlank()) {
            throw ErroDominio.validacao("tipo", "tipo de grupo é obrigatório");
        }
        Grupo grupo = grupoRepository.save(new Grupo(unidadeId, tipo, nome));

        var unidade = estrutura.consultarUnidade(unidadeId);
        ContaAutenticada conta = autorizacao.contaAtual();
        auditoria.registrar(conta.contaId(), new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "GRUPO_CRIADO", "grupo", grupo.getId(), ResultadoAuditoria.SUCESSO);
        return grupo;
    }

    public Participacao adicionarParticipacao(UUID grupoId, UUID pessoaId, String funcao, LocalDate inicioVigencia) {
        Grupo grupo = grupoRepository.findById(grupoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.GRUPO_NAO_ENCONTRADO));
        exigirGestorDoGrupo(grupo);
        if (!"PARTICIPANTE".equals(funcao) && !"LIDER".equals(funcao)) {
            throw ErroDominio.validacao("funcao", "função deve ser PARTICIPANTE ou LIDER");
        }
        if (inicioVigencia == null) {
            throw ErroDominio.validacao("inicioVigencia", "início de vigência é obrigatório");
        }
        pessoas.consultar(pessoaId);

        boolean jaParticipa = participacaoRepository.findByGrupoId(grupoId).stream()
                .anyMatch(p -> p.getPessoaId().equals(pessoaId) && p.vigenteEm(LocalDate.now()));
        if (jaParticipa) {
            throw ErroDominio.de(CodigoErro.PARTICIPACAO_DUPLICADA);
        }

        Participacao participacao = participacaoRepository.save(
                new Participacao(grupoId, pessoaId, funcao, inicioVigencia));

        var unidade = estrutura.consultarUnidade(grupo.getUnidadeId());
        ContaAutenticada conta = autorizacao.contaAtual();
        auditoria.registrar(conta.contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), grupo.getUnidadeId(), null),
                "PARTICIPACAO_ADICIONADA", "participacao", participacao.getId(), ResultadoAuditoria.SUCESSO);
        return participacao;
    }

    /**
     * Gestores do grupo: secretaria/administração com concessão na unidade, ou a
     * pessoa ligada à conta com participação vigente de LIDER neste grupo.
     */
    void exigirGestorDoGrupo(Grupo grupo) {
        ContaAutenticada conta = autorizacao.contaAtual();
        if (conta.temQualquerConcessaoEm(grupo.getUnidadeId(), Papel.SECRETARIA, Papel.ADMINISTRACAO)) {
            return;
        }
        exigirLiderVigenteDoGrupo(conta, grupo, "gerir");
    }

    /**
     * Leitura de um grupo: papéis operacionais da unidade (secretaria, administração,
     * dirigente) leem qualquer grupo da unidade; LIDER lê somente o grupo que
     * lidera vigente — participações e respostas de outros grupos não são da sua alçada.
     */
    void exigirLeituraDoGrupo(Grupo grupo) {
        ContaAutenticada conta = autorizacao.contaAtual();
        if (conta.temQualquerConcessaoEm(grupo.getUnidadeId(), Papel.SECRETARIA, Papel.ADMINISTRACAO,
                Papel.DIRIGENTE)) {
            return;
        }
        exigirLiderVigenteDoGrupo(conta, grupo, "ler");
    }

    private void exigirLiderVigenteDoGrupo(ContaAutenticada conta, Grupo grupo, String operacao) {
        if (!conta.temQualquerConcessaoEm(grupo.getUnidadeId(), Papel.LIDER)) {
            throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO,
                    "A conta não possui concessão vigente para " + operacao + " este grupo");
        }
        if (conta.pessoaId() == null) {
            throw ErroDominio.de(CodigoErro.CONTA_SEM_PESSOA);
        }
        if (!ehLiderVigente(grupo.getId(), conta.pessoaId())) {
            throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO, "A conta não é líder vigente deste grupo");
        }
    }

    private boolean ehLiderVigente(UUID grupoId, UUID pessoaId) {
        return participacaoRepository.findByGrupoId(grupoId).stream()
                .anyMatch(p -> p.getPessoaId().equals(pessoaId) && "LIDER".equals(p.getFuncao())
                        && p.vigenteEm(LocalDate.now()));
    }

    // ---------- leituras autorizadas (controllers não tocam repositórios) ----------

    /**
     * Papéis operacionais veem todos os grupos da unidade. LIDER vê apenas os
     * grupos que lidera vigente — a listagem nunca expõe estrutura além da alçada.
     */
    @Transactional(readOnly = true)
    public List<Grupo> listarDaUnidade(UUID unidadeId) {
        ContaAutenticada conta = autorizacao.contaAtual();
        if (conta.temQualquerConcessaoEm(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE)) {
            return grupoRepository.findByUnidadeIdOrderByNome(unidadeId);
        }
        if (!conta.temQualquerConcessaoEm(unidadeId, Papel.LIDER)) {
            throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO,
                    "A conta não possui concessão vigente para listar grupos desta unidade");
        }
        if (conta.pessoaId() == null) {
            return List.of();
        }
        LocalDate hoje = LocalDate.now();
        Set<UUID> gruposLiderados = participacaoRepository.findByPessoaId(conta.pessoaId()).stream()
                .filter(p -> "LIDER".equals(p.getFuncao()) && p.vigenteEm(hoje))
                .map(Participacao::getGrupoId)
                .collect(java.util.stream.Collectors.toSet());
        return grupoRepository.findAllById(gruposLiderados).stream()
                .filter(g -> g.getUnidadeId().equals(unidadeId))
                .sorted(java.util.Comparator.comparing(Grupo::getNome))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Participacao> participacoesDoGrupo(UUID grupoId) {
        Grupo grupo = grupoRepository.findById(grupoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.GRUPO_NAO_ENCONTRADO));
        exigirLeituraDoGrupo(grupo);
        return participacaoRepository.findByGrupoId(grupoId);
    }
}
