package org.koinonia.grupos.internal.app;

import java.util.List;
import java.util.Set;

import java.time.LocalDate;
import java.util.UUID;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.ContaAutenticada;
import org.koinonia.identidade.api.Papel;
import org.koinonia.nomeacoes.api.NomeacoesOperacoes;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.koinonia.grupos.internal.domain.Grupo;
import org.koinonia.grupos.internal.domain.GrupoRepository;
import org.koinonia.grupos.internal.domain.Participacao;
import org.koinonia.grupos.internal.domain.ParticipacaoRepository;
import org.koinonia.ministerial.api.ConfigMinisterialPort;
import org.koinonia.pessoas.api.PessoasOperacoes;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Casos de uso de coletivos e vínculos de participação. Separação de autoridade:
 *
 * - a secretaria/administração gerencia coletivos e vínculos (participações e
 *   matrículas) — gestão administrativa sem peso eclesiástico;
 * - liderança, regência e professorado NÃO são geridos aqui: são nomeações
 *   tipadas no módulo de nomeações, instituídas por autoridade competente;
 * - o líder vê a composição do próprio coletivo mas não gerencia vínculos;
 * - dissolução é lógica: encerra participações e nomeações vigentes na data,
 *   preservando todo o histórico.
 */
@Service
@Transactional
public class GruposApplicationService implements org.koinonia.grupos.api.GruposOperacoes {

    private final GrupoRepository grupoRepository;
    private final ParticipacaoRepository participacaoRepository;
    private final EstruturaOperacoes estrutura;
    private final PessoasOperacoes pessoas;
    private final NomeacoesOperacoes nomeacoes;
    private final ConfigMinisterialPort ministerial;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;

    public GruposApplicationService(GrupoRepository grupoRepository, ParticipacaoRepository participacaoRepository,
                                    EstruturaOperacoes estrutura, PessoasOperacoes pessoas, NomeacoesOperacoes nomeacoes,
                                    ConfigMinisterialPort ministerial, Autorizacao autorizacao, Auditoria auditoria) {
        this.grupoRepository = grupoRepository;
        this.participacaoRepository = participacaoRepository;
        this.estrutura = estrutura;
        this.pessoas = pessoas;
        this.nomeacoes = nomeacoes;
        this.ministerial = ministerial;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
    }

    public Grupo criarGrupo(UUID unidadeId, String tipo, String nome, String departamento) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO);
        if (tipo == null || tipo.isBlank()) {
            throw ErroDominio.validacao("tipo", "tipo de grupo é obrigatório");
        }
        var configurados = ministerial.configuracao().tiposGrupo();
        if (configurados != null && !configurados.isEmpty() && !configurados.contains(tipo)) {
            throw ErroDominio.validacao("tipo", "tipo de coletivo não configurado no pacote ministerial");
        }
        if (departamento != null) {
            var departamentos = ministerial.configuracao().departamentos();
            if (departamentos != null && !departamentos.isEmpty() && !departamentos.contains(departamento)) {
                throw ErroDominio.de(CodigoErro.DEPARTAMENTO_NAO_CONFIGURADO).comDetalhe("departamento", departamento);
            }
        }
        Grupo grupo = grupoRepository.save(new Grupo(unidadeId, tipo, nome, departamento));

        var unidade = estrutura.consultarUnidade(unidadeId);
        ContaAutenticada conta = autorizacao.contaAtual();
        auditoria.registrar(conta.contaId(), new ContextoInstitucional(unidade.organizacaoId(), unidadeId, departamento),
                "GRUPO_CRIADO", "grupo", grupo.getId(), ResultadoAuditoria.SUCESSO);
        return grupo;
    }

    /**
     * Dissolução lógica: encerra participações e nomeações vigentes na data,
     * preservando chamadas, escalas e histórico. Nunca é destrutiva.
     */
    public Grupo dissolverGrupo(UUID grupoId, LocalDate dataEncerramento) {
        Grupo grupo = grupoRepository.findById(grupoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.GRUPO_NAO_ENCONTRADO));
        autorizacao.exigirPapel(grupo.getUnidadeId(), Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE);
        autorizacao.exigirSegundoFator();
        if (!grupo.ativo()) {
            throw ErroDominio.de(CodigoErro.GRUPO_ENCERRADO);
        }
        LocalDate fim = dataEncerramento == null ? LocalDate.now() : dataEncerramento;
        grupo.dissolver();
        for (Participacao p : participacaoRepository.findByGrupoId(grupoId)) {
            if (p.vigenteEm(LocalDate.now())) {
                p.encerrar(fim);
                participacaoRepository.save(p);
            }
        }
        nomeacoes.encerrarNomeacoesDoColetivo(grupoId, fim);
        grupoRepository.save(grupo);
        var unidade = estrutura.consultarUnidade(grupo.getUnidadeId());
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), grupo.getUnidadeId(), grupo.getDepartamento()),
                "GRUPO_DISSOLVIDO", "grupo", grupo.getId(), ResultadoAuditoria.SUCESSO);
        return grupo;
    }

    public Participacao adicionarParticipacao(UUID grupoId, UUID pessoaId, LocalDate inicioVigencia) {
        Grupo grupo = grupoRepository.findById(grupoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.GRUPO_NAO_ENCONTRADO));
        exigirGestorDoGrupo(grupo);
        if (!grupo.ativo()) {
            throw ErroDominio.de(CodigoErro.GRUPO_ENCERRADO);
        }
        if (inicioVigencia == null) {
            throw ErroDominio.validacao("inicioVigencia", "início de vigência é obrigatório");
        }
        pessoas.consultar(pessoaId);
        if (!pessoas.unidadesVinculadas(pessoaId).contains(grupo.getUnidadeId())) {
            throw ErroDominio.de(CodigoErro.SEM_VINCULO_VIGENTE,
                    "participação exige vínculo vigente da pessoa na unidade do coletivo");
        }

        boolean jaParticipa = participacaoRepository.findByGrupoId(grupoId).stream()
                .anyMatch(p -> p.getPessoaId().equals(pessoaId) && p.vigenteEm(LocalDate.now()));
        if (jaParticipa) {
            throw ErroDominio.de(CodigoErro.PARTICIPACAO_DUPLICADA);
        }

        // reativação reaproveita vínculo encerrado da mesma pessoa no mesmo coletivo
        var reaproveitavel = participacaoRepository.findByGrupoId(grupoId).stream()
                .filter(p -> p.getPessoaId().equals(pessoaId) && !p.vigenteEm(LocalDate.now())
                        && p.getFimVigencia() != null)
                .findFirst();
        Participacao participacao;
        if (reaproveitavel.isPresent() && !inicioVigencia.isBefore(reaproveitavel.get().getFimVigencia())) {
            participacao = reaproveitavel.get();
            participacao.reabrir(inicioVigencia);
            participacaoRepository.save(participacao);
        } else {
            participacao = participacaoRepository.save(new Participacao(grupoId, pessoaId, inicioVigencia));
        }

        var unidade = estrutura.consultarUnidade(grupo.getUnidadeId());
        ContaAutenticada conta = autorizacao.contaAtual();
        auditoria.registrar(conta.contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), grupo.getUnidadeId(), grupo.getDepartamento()),
                "PARTICIPACAO_ADICIONADA", "participacao", participacao.getId(), ResultadoAuditoria.SUCESSO);
        return participacao;
    }

    /**
     * Encerramento preserva histórico — o vínculo ganha fim de vigência, nunca
     * é excluído. A frequência e as escalas passadas continuam existindo.
     */
    public Participacao encerrarParticipacao(UUID participacaoId, LocalDate fimVigencia) {
        var participacao = participacaoRepository.findById(participacaoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.NAO_ENCONTRADO, "participação inexistente"));
        Grupo grupo = grupoRepository.findById(participacao.getGrupoId())
                .orElseThrow(() -> ErroDominio.de(CodigoErro.GRUPO_NAO_ENCONTRADO));
        exigirGestorDoGrupo(grupo);
        LocalDate fim = fimVigencia == null ? LocalDate.now() : fimVigencia;
        if (fim.isBefore(participacao.getInicioVigencia())) {
            throw ErroDominio.validacao("fimVigencia", "o fim de vigência não pode ser anterior ao início");
        }
        participacao.encerrar(fim);
        var unidade = estrutura.consultarUnidade(grupo.getUnidadeId());
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), grupo.getUnidadeId(), grupo.getDepartamento()),
                "PARTICIPACAO_ENCERRADA", "participacao", participacao.getId(), ResultadoAuditoria.SUCESSO);
        return participacaoRepository.save(participacao);
    }

    /**
     * Gestores dos vínculos: secretaria/administração com concessão na unidade.
     * Líder vê a composição do próprio coletivo mas não gerencia vínculos — e
     * jamais instituirá funções por aqui, porque função é nomeação tipada.
     */
    /**
     * Gestão de escalas é do líder vigente do coletivo — a secretaria opera em
     * cobertura. Distinto da gestão de vínculos, que é ato secretarial.
     */
    void exigirGestorDeEscalasDoGrupo(Grupo grupo) {
        ContaAutenticada conta = autorizacao.contaAtual();
        if (conta.temQualquerConcessaoEm(grupo.getUnidadeId(), Papel.SECRETARIA, Papel.ADMINISTRACAO)) {
            return;
        }
        exigirLiderVigenteDoGrupo(conta, grupo, "gerir escalas de");
    }

    void exigirGestorDoGrupo(Grupo grupo) {
        ContaAutenticada conta = autorizacao.contaAtual();
        if (conta.temQualquerConcessaoEm(grupo.getUnidadeId(), Papel.SECRETARIA, Papel.ADMINISTRACAO)) {
            autorizacao.exigirPapel(grupo.getUnidadeId(), Papel.SECRETARIA, Papel.ADMINISTRACAO);
            return;
        }
        throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO,
                "Gestão de vínculos do coletivo é da secretaria — líder acompanha o próprio coletivo");
    }

    /**
     * Leitura de um grupo: papéis operacionais da unidade (secretaria, administração,
     * dirigente) leem qualquer grupo da unidade; LIDER lê somente o grupo que
     * lidera vigente — verificado por nomeação tipada, nunca por nome nem por
     * atributo de vínculo.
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
        if (!nomeacoes.ehLiderVigenteDoColetivo(conta.pessoaId(), grupo.getId())) {
            throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO, "A conta não é líder vigente deste grupo");
        }
    }

    // ---------- leituras autorizadas (controllers não tocam repositórios) ----------

    /**
     * Papéis operacionais veem todos os grupos da unidade. LIDER vê apenas os
     * grupos que lidera vigente — resolvidos por nomeação tipada, à prova de
     * homônimos. Coletivos dissolvidos saem da listagem operacional.
     */
    @Transactional(readOnly = true)
    /**
     * Efeito da transferência: participações vigentes da pessoa em coletivos da
     * unidade de origem encerram juntas. Sem alçada própria — quem chama é o
     * workflow de solicitações, já autorizado.
     */
    @Override
    public int encerrarParticipacoesDaPessoaNaUnidade(UUID pessoaId, UUID unidadeId, LocalDate fim) {
        var gruposDaUnidade = grupoRepository.findByUnidadeIdOrderByNome(unidadeId).stream().map(org.koinonia.grupos.internal.domain.Grupo::getId).toList();
        if (gruposDaUnidade.isEmpty()) {
            return 0;
        }
        int encerradas = 0;
        for (var participacao : participacaoRepository.findByPessoaId(pessoaId)) {
            if (gruposDaUnidade.contains(participacao.getGrupoId()) && participacao.vigenteEm(fim)) {
                participacao.encerrar(fim);
                participacaoRepository.save(participacao);
                encerradas++;
            }
        }
        return encerradas;
    }

    public List<Grupo> listarDaUnidade(UUID unidadeId) {
        ContaAutenticada conta = autorizacao.contaAtual();
        if (conta.temQualquerConcessaoEm(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE)) {
            return grupoRepository.findByUnidadeIdOrderByNome(unidadeId).stream()
                    .filter(Grupo::ativo)
                    .toList();
        }
        if (!conta.temQualquerConcessaoEm(unidadeId, Papel.LIDER)) {
            throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO,
                    "A conta não possui concessão vigente para listar grupos desta unidade");
        }
        if (conta.pessoaId() == null) {
            return List.of();
        }
        Set<UUID> gruposLiderados = new java.util.HashSet<>();
        for (var nomeacao : nomeacoes.nomeacoesVigentesDaPessoa(conta.pessoaId())) {
            if (nomeacao.grupoId() != null && "LIDER_COLETIVO".equals(nomeacao.tipo())) {
                gruposLiderados.add(nomeacao.grupoId());
            }
        }
        return grupoRepository.findAllById(gruposLiderados).stream()
                .filter(g -> g.getUnidadeId().equals(unidadeId) && g.ativo())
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

    @Override
    public java.util.List<ColetivoInfo> coletivosDaUnidade(UUID unidadeId, String tipo) {
        return grupoRepository.findByUnidadeIdOrderByNome(unidadeId).stream()
                .filter(g -> tipo == null || tipo.equals(g.getTipo()))
                .map(g -> new ColetivoInfo(g.getId(), g.getUnidadeId(), g.getTipo(), g.getNome(), g.getDepartamento(),
                        g.getEncerradoEm() != null))
                .toList();
    }

    @Override
    @Override
    @Transactional(readOnly = true)
    public java.util.List<ColetivoInfo> coletivosVigentesDaPessoa(UUID pessoaId) {
        var hoje = LocalDate.now();
        return participacaoRepository.findByPessoaId(pessoaId).stream()
                .filter(part -> part.vigenteEm(hoje))
                .map(part -> grupoRepository.findById(part.getGrupoId()))
                .flatMap(java.util.Optional::stream)
                .filter(org.koinonia.grupos.internal.domain.Grupo::ativo)
                .map(g -> new ColetivoInfo(g.getId(), g.getUnidadeId(), g.getTipo(), g.getNome(), g.getDepartamento(), !g.ativo()))
                .toList();
    }

    public java.util.List<UUID> participantesVigentes(UUID grupoId) {
        var hoje = LocalDate.now();
        return participacaoRepository.findByGrupoId(grupoId).stream()
                .filter(p -> p.vigenteEm(hoje))
                .map(org.koinonia.grupos.internal.domain.Participacao::getPessoaId)
                .toList();
    }

    @Override
    public ColetivoInfo exigirColetivo(UUID grupoId) {
        var grupo = grupoRepository.findById(grupoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.GRUPO_NAO_ENCONTRADO));
        return new ColetivoInfo(grupo.getId(), grupo.getUnidadeId(), grupo.getTipo(), grupo.getNome(),
                grupo.getDepartamento(), grupo.getEncerradoEm() != null);
    }

}
