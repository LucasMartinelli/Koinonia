package org.koinonia.grupos.internal.app;

import java.util.List;

import java.time.LocalDate;
import java.util.UUID;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.ContaAutenticada;
import org.koinonia.identidade.api.Papel;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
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
            throw ErroDominio.validacao("Tipo de grupo é obrigatório");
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
                .orElseThrow(() -> ErroDominio.naoEncontrado("Grupo não encontrado"));
        exigirGestorDoGrupo(grupo);
        if (!"PARTICIPANTE".equals(funcao) && !"LIDER".equals(funcao)) {
            throw ErroDominio.validacao("Função deve ser PARTICIPANTE ou LIDER");
        }
        if (inicioVigencia == null) {
            throw ErroDominio.validacao("Início de vigência é obrigatório");
        }
        pessoas.consultar(pessoaId);

        boolean jaParticipa = participacaoRepository.findByGrupoId(grupoId).stream()
                .anyMatch(p -> p.getPessoaId().equals(pessoaId) && p.vigenteEm(LocalDate.now()));
        if (jaParticipa) {
            throw ErroDominio.conflito("A pessoa já possui participação vigente neste grupo");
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
        if (!conta.temQualquerConcessaoEm(grupo.getUnidadeId(), Papel.LIDER)) {
            throw ErroDominio.naoAutorizado("A conta não possui concessão vigente para gerir este grupo");
        }
        if (conta.pessoaId() == null) {
            throw ErroDominio.naoAutorizado("A conta não está vinculada a uma pessoa cadastrada");
        }
        boolean liderDoGrupo = participacaoRepository.findByGrupoId(grupo.getId()).stream()
                .anyMatch(p -> p.getPessoaId().equals(conta.pessoaId()) && "LIDER".equals(p.getFuncao())
                        && p.vigenteEm(LocalDate.now()));
        if (!liderDoGrupo) {
            throw ErroDominio.naoAutorizado("A conta não é líder vigente deste grupo");
        }
    }

    // ---------- leituras autorizadas (controllers não tocam repositórios) ----------

    @Transactional(readOnly = true)
    public List<Grupo> listarDaUnidade(UUID unidadeId) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE, Papel.LIDER);
        return grupoRepository.findByUnidadeIdOrderByNome(unidadeId);
    }

    @Transactional(readOnly = true)
    public List<Participacao> participacoesDoGrupo(UUID grupoId) {
        Grupo grupo = grupoRepository.findById(grupoId)
                .orElseThrow(() -> ErroDominio.naoEncontrado("Grupo não encontrado"));
        autorizacao.exigirPapel(grupo.getUnidadeId(), Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE,
                Papel.LIDER);
        return participacaoRepository.findByGrupoId(grupoId);
    }
}
