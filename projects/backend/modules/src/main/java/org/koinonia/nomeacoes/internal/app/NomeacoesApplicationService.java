package org.koinonia.nomeacoes.internal.app;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.ContaAutenticada;
import org.koinonia.identidade.api.Papel;
import org.koinonia.ministerial.api.ConfigMinisterialPort;
import org.koinonia.nomeacoes.api.ColetivoConsultaPort;
import org.koinonia.nomeacoes.api.NomeacoesOperacoes;
import org.koinonia.nomeacoes.internal.domain.CargoPessoa;
import org.koinonia.nomeacoes.internal.domain.CargoPessoaRepository;
import org.koinonia.nomeacoes.internal.domain.Nomeacao;
import org.koinonia.nomeacoes.internal.domain.NomeacaoRepository;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.koinonia.pessoas.api.PessoasOperacoes;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Casos de uso de nomeações e cargos eclesiásticos. Regras centrais:
 *
 * - instituir liderança/regência de coletivo é ato pastoral (DIRIGENTE) — a
 *   secretaria gerencia vínculos, nunca instituir função com peso eclesiástico;
 * - professorado de EBD é autoridade da superintendência — dirigente local ou
 *   pessoa com nomeação vigente de SUPERINTENDENTE_EBD na unidade;
 * - nomeação exige vínculo vigente da pessoa na unidade do escopo — ninguém é
 *   nomeado em igreja alheia;
 * - coletivos têm no máximo três pessoas por função (liderança plural);
 * - encerramento preserva histórico, nunca exclui.
 */
@Service
@Transactional
public class NomeacoesApplicationService implements NomeacoesOperacoes {

    private final NomeacaoRepository nomeacaoRepository;
    private final CargoPessoaRepository cargoRepository;
    private final EstruturaOperacoes estrutura;
    private final PessoasOperacoes pessoas;
    private final ColetivoConsultaPort coletivos;
    private final ConfigMinisterialPort ministerial;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;

    public NomeacoesApplicationService(NomeacaoRepository nomeacaoRepository, CargoPessoaRepository cargoRepository,
                                       EstruturaOperacoes estrutura, PessoasOperacoes pessoas,
                                       ColetivoConsultaPort coletivos, ConfigMinisterialPort ministerial,
                                       Autorizacao autorizacao, Auditoria auditoria) {
        this.nomeacaoRepository = nomeacaoRepository;
        this.cargoRepository = cargoRepository;
        this.estrutura = estrutura;
        this.pessoas = pessoas;
        this.coletivos = coletivos;
        this.ministerial = ministerial;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
    }

    // ---------- nomeações ----------

    public Nomeacao instituir(UUID pessoaId, String tipo, UUID unidadeId, String departamento, UUID grupoId,
                              String funcaoExibicao, LocalDate inicioVigencia, boolean interina) {
        validarTipo(tipo);
        validarEscopoDoTipo(tipo, departamento, grupoId);
        exigirAutoridadeDaInstituicao(tipo, unidadeId);
        if (inicioVigencia == null) {
            throw ErroDominio.validacao("inicioVigencia", "início de vigência é obrigatório");
        }
        exigirVinculoNaUnidade(pessoaId, unidadeId);
        if (grupoId != null && !coletivos.coletivoAtivoNaUnidade(grupoId, unidadeId)) {
            throw ErroDominio.de(CodigoErro.GRUPO_NAO_ENCONTRADO,
                    "coletivo inexistente, dissolvido ou de outra unidade: " + grupoId);
        }
        if (funcaoExibicao == null || funcaoExibicao.isBlank()) {
            throw ErroDominio.validacao("funcaoExibicao", "a função de exibição é obrigatória");
        }
        exigirLimitePorFuncao(tipo, unidadeId, departamento, grupoId);
        exigirNaoDuplicada(pessoaId, tipo, unidadeId, departamento, grupoId);

        var conta = autorizacao.contaAtual();
        var nomeacao = nomeacaoRepository.save(new Nomeacao(pessoaId, unidadeId, tipo, departamento, grupoId,
                funcaoExibicao.trim(), inicioVigencia, rotuloAutoridade(conta), interina));
        var unidade = estrutura.consultarUnidade(unidadeId);
        auditoria.registrar(conta.contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), unidadeId, departamento),
                "NOMEACAO_INSTITUIDA", "nomeacao", nomeacao.getId(), ResultadoAuditoria.SUCESSO);
        return nomeacao;
    }

    public Nomeacao destituir(UUID nomeacaoId, LocalDate fimVigencia) {
        var nomeacao = nomeacaoRepository.findById(nomeacaoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.NOMEACAO_NAO_ENCONTRADA));
        exigirAutoridadeDaInstituicao(nomeacao.getTipo(), nomeacao.getUnidadeId());
        LocalDate fim = fimVigencia == null ? LocalDate.now() : fimVigencia;
        if (fim.isBefore(nomeacao.getInicioVigencia())) {
            throw ErroDominio.validacao("fimVigencia", "o fim de vigência não pode ser anterior ao início");
        }
        nomeacao.encerrar(fim);
        var unidade = estrutura.consultarUnidade(nomeacao.getUnidadeId());
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), nomeacao.getUnidadeId(), nomeacao.getDepartamento()),
                "NOMEACAO_DESTITUIDA", "nomeacao", nomeacao.getId(), ResultadoAuditoria.SUCESSO);
        return nomeacaoRepository.save(nomeacao);
    }

    // ---------- cargos eclesiásticos ----------

    public CargoPessoa registrarCargo(UUID pessoaId, UUID unidadeId, String cargo, LocalDate inicioVigencia) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.DIRIGENTE, Papel.ADMINISTRACAO);
        var configurados = ministerial.configuracao().cargosEclesiasticos();
        if (configurados == null || !configurados.contains(cargo)) {
            throw ErroDominio.de(CodigoErro.CARGO_NAO_CONFIGURADO).comDetalhe("cargo", cargo);
        }
        if (inicioVigencia == null) {
            throw ErroDominio.validacao("inicioVigencia", "início de vigência é obrigatório");
        }
        exigirVinculoNaUnidade(pessoaId, unidadeId);
        var conta = autorizacao.contaAtual();
        var registro = cargoRepository.save(new CargoPessoa(pessoaId, unidadeId, cargo, inicioVigencia,
                rotuloAutoridade(conta)));
        var unidade = estrutura.consultarUnidade(unidadeId);
        auditoria.registrar(conta.contaId(), new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "CARGO_REGISTRADO", "cargo_pessoa", registro.getId(), ResultadoAuditoria.SUCESSO);
        return registro;
    }

    public CargoPessoa encerrarCargo(UUID cargoId, LocalDate fimVigencia) {
        var registro = cargoRepository.findById(cargoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.CARGO_NAO_ENCONTRADO));
        autorizacao.exigirPapel(registro.getUnidadeId(), Papel.SECRETARIA, Papel.DIRIGENTE, Papel.ADMINISTRACAO);
        registro.encerrar(fimVigencia == null ? LocalDate.now() : fimVigencia);
        var unidade = estrutura.consultarUnidade(registro.getUnidadeId());
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), registro.getUnidadeId(), null),
                "CARGO_ENCERRADO", "cargo_pessoa", registro.getId(), ResultadoAuditoria.SUCESSO);
        return cargoRepository.save(registro);
    }

    @Transactional(readOnly = true)
    public List<CargoPessoa> cargosDaPessoa(UUID pessoaId) {
        pessoas.consultarAutorizado(pessoaId);
        return cargoRepository.findByPessoaId(pessoaId);
    }

    // ---------- consultas autorizadas ----------

    @Transactional(readOnly = true)
    public List<Nomeacao> nomeacoesDaUnidade(UUID unidadeId, String tipo) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.DIRIGENTE, Papel.ADMINISTRACAO, Papel.LIDER);
        var hoje = LocalDate.now();
        var base = tipo == null ? nomeacaoRepository.findByUnidadeId(unidadeId)
                : nomeacaoRepository.findByUnidadeIdAndTipo(unidadeId, tipo);
        return base.stream().filter(n -> n.vigenteEm(hoje)).toList();
    }

    @Transactional(readOnly = true)
    public List<Nomeacao> nomeacoesDaPessoa(UUID pessoaId) {
        pessoas.consultarAutorizado(pessoaId);
        return nomeacaoRepository.findByPessoaId(pessoaId);
    }

    // ---------- NomeacoesOperacoes (api entre módulos) ----------

    @Override
    @Transactional(readOnly = true)
    public List<NomeacaoInfo> nomeacoesVigentesDoColetivo(UUID grupoId) {
        var hoje = LocalDate.now();
        return nomeacaoRepository.findByGrupoId(grupoId).stream()
                .filter(n -> n.vigenteEm(hoje)).map(this::paraInfo).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<NomeacaoInfo> nomeacoesVigentesDaPessoa(UUID pessoaId) {
        var hoje = LocalDate.now();
        return nomeacaoRepository.findByPessoaId(pessoaId).stream()
                .filter(n -> n.vigenteEm(hoje)).map(this::paraInfo).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<NomeacaoInfo> nomeacoesVigentesDaUnidade(UUID unidadeId, String tipo) {
        var hoje = LocalDate.now();
        var base = tipo == null ? nomeacaoRepository.findByUnidadeId(unidadeId)
                : nomeacaoRepository.findByUnidadeIdAndTipo(unidadeId, tipo);
        return base.stream().filter(n -> n.vigenteEm(hoje)).map(this::paraInfo).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public boolean ehLiderVigenteDoColetivo(UUID pessoaId, UUID grupoId) {
        var hoje = LocalDate.now();
        return nomeacaoRepository.findByGrupoId(grupoId).stream()
                .anyMatch(n -> n.getPessoaId().equals(pessoaId)
                        && Nomeacao.LIDER_COLETIVO.equals(n.getTipo()) && n.vigenteEm(hoje));
    }

    @Override
    @Transactional(readOnly = true)
    public boolean temNomeacaoVigente(UUID pessoaId, UUID unidadeId, String tipo, String departamento) {
        var hoje = LocalDate.now();
        return nomeacaoRepository.findByUnidadeIdAndTipo(unidadeId, tipo).stream()
                .anyMatch(n -> n.getPessoaId().equals(pessoaId) && n.vigenteEm(hoje)
                        && (departamento == null || departamento.equals(n.getDepartamento())));
    }

    @Override
    public int encerrarNomeacoesDaPessoaNaUnidade(UUID pessoaId, UUID unidadeId, LocalDate fim) {
        var hoje = LocalDate.now();
        int encerradas = 0;
        for (Nomeacao n : nomeacaoRepository.findByPessoaId(pessoaId)) {
            if (n.getUnidadeId().equals(unidadeId) && n.vigenteEm(hoje)) {
                n.encerrar(fim);
                nomeacaoRepository.save(n);
                encerradas++;
            }
        }
        return encerradas;
    }

    @Override
    public int encerrarNomeacoesDoColetivo(UUID grupoId, LocalDate fim) {
        var hoje = LocalDate.now();
        int encerradas = 0;
        for (Nomeacao n : nomeacaoRepository.findByGrupoId(grupoId)) {
            if (n.vigenteEm(hoje)) {
                n.encerrar(fim);
                nomeacaoRepository.save(n);
                encerradas++;
            }
        }
        return encerradas;
    }

    // ---------- regras internas ----------

    private void validarTipo(String tipo) {
        var validos = List.of(Nomeacao.LIDER_COLETIVO, Nomeacao.REGENTE_COLETIVO, Nomeacao.PROFESSOR_EBD,
                Nomeacao.SUPERINTENDENTE_EBD, Nomeacao.COORDENADOR_DEPARTAMENTO, Nomeacao.SECRETARIA_LOCAL,
                Nomeacao.TESOUREIRO_LOCAL, Nomeacao.OUTRA);
        if (!validos.contains(tipo)) {
            throw ErroDominio.de(CodigoErro.TIPO_NOMEACAO_INVALIDO).comDetalhe("tipo", tipo);
        }
    }

    private void validarEscopoDoTipo(String tipo, String departamento, UUID grupoId) {
        boolean exigeGrupo = Nomeacao.LIDER_COLETIVO.equals(tipo) || Nomeacao.REGENTE_COLETIVO.equals(tipo)
                || Nomeacao.PROFESSOR_EBD.equals(tipo);
        boolean exigeDepartamento = Nomeacao.SUPERINTENDENTE_EBD.equals(tipo)
                || Nomeacao.COORDENADOR_DEPARTAMENTO.equals(tipo);
        if (exigeGrupo && grupoId == null) {
            throw ErroDominio.validacao("grupoId", "nomeação em coletivo exige o coletivo");
        }
        if (exigeDepartamento && departamento == null) {
            throw ErroDominio.validacao("departamento", "esta nomeação exige o departamento");
        }
        if (departamento != null) {
            var configurados = ministerial.configuracao().departamentos();
            if (configurados != null && !configurados.isEmpty() && !configurados.contains(departamento)) {
                throw ErroDominio.de(CodigoErro.DEPARTAMENTO_NAO_CONFIGURADO).comDetalhe("departamento", departamento);
            }
        }
    }

    /**
     * Autoridade da instituição por tipo. Liderança e regência de coletivo são
     * ato pastoral; professorado é da superintendência de EBD (ou dirigente);
     * nomeações administrativas locais são do dirigente. Segundo fator é exigido
     * pelo próprio controle de papel privilegiado.
     */
    private void exigirAutoridadeDaInstituicao(String tipo, UUID unidadeId) {
        var conta = autorizacao.contaAtual();
        if (conta.temQualquerConcessaoEm(unidadeId, Papel.DIRIGENTE)) {
            autorizacao.exigirPapel(unidadeId, Papel.DIRIGENTE);
            return;
        }
        if (Nomeacao.PROFESSOR_EBD.equals(tipo)
                && conta.temQualquerConcessaoEm(unidadeId, Papel.LIDER)
                && conta.pessoaId() != null
                && temNomeacaoVigente(conta.pessoaId(), unidadeId, Nomeacao.SUPERINTENDENTE_EBD, null)) {
            autorizacao.exigirSegundoFator();
            return;
        }
        throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO,
                "instituição de nomeação tipo " + tipo + " exige autoridade competente na unidade");
    }

    private void exigirVinculoNaUnidade(UUID pessoaId, UUID unidadeId) {
        pessoas.consultar(pessoaId);
        if (!pessoas.unidadesVinculadas(pessoaId).contains(unidadeId)) {
            throw ErroDominio.de(CodigoErro.NOMEACAO_FORA_DA_UNIDADE);
        }
    }

    private void exigirLimitePorFuncao(String tipo, UUID unidadeId, String departamento, UUID grupoId) {
        var hoje = LocalDate.now();
        long vigentes;
        if (grupoId != null) {
            vigentes = nomeacaoRepository.findByGrupoId(grupoId).stream()
                    .filter(n -> tipo.equals(n.getTipo()) && n.vigenteEm(hoje)).count();
        } else {
            vigentes = nomeacaoRepository.findByUnidadeIdAndTipo(unidadeId, tipo).stream()
                    .filter(n -> n.vigenteEm(hoje)
                            && java.util.Objects.equals(departamento, n.getDepartamento()))
                    .count();
        }
        if (vigentes >= Nomeacao.MAXIMO_POR_FUNCAO) {
            throw ErroDominio.de(CodigoErro.LIMITE_FUNCAO_COLETIVO);
        }
    }

    private void exigirNaoDuplicada(UUID pessoaId, String tipo, UUID unidadeId, String departamento, UUID grupoId) {
        var hoje = LocalDate.now();
        boolean duplicada = nomeacaoRepository.findByPessoaId(pessoaId).stream()
                .anyMatch(n -> tipo.equals(n.getTipo()) && n.getUnidadeId().equals(unidadeId)
                        && java.util.Objects.equals(departamento, n.getDepartamento())
                        && java.util.Objects.equals(grupoId, n.getGrupoId()) && n.vigenteEm(hoje));
        if (duplicada) {
            throw ErroDominio.de(CodigoErro.NOMEACAO_DUPLICADA);
        }
    }

    private String rotuloAutoridade(ContaAutenticada conta) {
        return conta.email() != null ? conta.email() : conta.contaId().toString();
    }

    private NomeacaoInfo paraInfo(Nomeacao n) {
        return new NomeacaoInfo(n.getId(), n.getPessoaId(), n.getUnidadeId(), n.getTipo(), n.getDepartamento(),
                n.getGrupoId(), n.getFuncaoExibicao(), n.getInicioVigencia(), n.isInterina());
    }
}
