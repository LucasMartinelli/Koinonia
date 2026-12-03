package org.koinonia.pessoas.internal.app;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.ContaAutenticada;
import org.koinonia.identidade.api.Papel;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.koinonia.pessoas.api.PessoasOperacoes;
import org.koinonia.pessoas.internal.domain.Pessoa;
import org.koinonia.pessoas.internal.domain.PessoaRepository;
import org.koinonia.pessoas.internal.domain.Vinculo;
import org.koinonia.pessoas.internal.domain.VinculoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Casos de uso de pessoas. A autorização é verificada aqui — não só no controller —
 * porque o worker executa operações de domínio sem HTTP e precisa do mesmo controle.
 */
@Service
@Transactional
public class PessoasApplicationService implements PessoasOperacoes {

    private final PessoaRepository pessoaRepository;
    private final VinculoRepository vinculoRepository;
    private final EstruturaOperacoes estrutura;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;

    public PessoasApplicationService(PessoaRepository pessoaRepository, VinculoRepository vinculoRepository,
                                     EstruturaOperacoes estrutura, Autorizacao autorizacao, Auditoria auditoria) {
        this.pessoaRepository = pessoaRepository;
        this.vinculoRepository = vinculoRepository;
        this.estrutura = estrutura;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
    }

    @Override
    public PessoaInfo cadastrar(UUID unidadeId, String nome, String categoria, LocalDate inicioVigencia,
                                LocalDate dataNascimento, String email, String telefone) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO);
        if (nome == null || nome.isBlank()) {
            throw ErroDominio.validacao("Nome é obrigatório");
        }
        if (categoria == null || categoria.isBlank()) {
            throw ErroDominio.validacao("Categoria de vínculo é obrigatória");
        }
        if (inicioVigencia == null) {
            throw ErroDominio.validacao("Início de vigência do vínculo é obrigatório");
        }
        var unidade = estrutura.consultarUnidade(unidadeId);

        Pessoa pessoa = new Pessoa(nome, dataNascimento, email, telefone);
        pessoaRepository.save(pessoa);
        vinculoRepository.save(new Vinculo(pessoa.getId(), unidadeId, categoria, inicioVigencia));

        ContaAutenticada conta = autorizacao.contaAtual();
        auditoria.registrar(conta.contaId(), new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "PESSOA_CADASTRADA", "pessoa", pessoa.getId(), ResultadoAuditoria.SUCESSO);

        return paraInfo(pessoa);
    }

    @Override
    @Transactional(readOnly = true)
    public PessoaInfo consultar(UUID pessoaId) {
        return pessoaRepository.findById(pessoaId)
                .map(this::paraInfo)
                .orElseThrow(() -> ErroDominio.naoEncontrado("Pessoa não encontrada"));
    }

    @Override
    @Transactional(readOnly = true)
    public List<UUID> unidadesVinculadas(UUID pessoaId) {
        return vinculoRepository.findByPessoaId(pessoaId).stream()
                .filter(v -> "ATIVO".equals(v.getSituacao()) && v.vigenteEm(LocalDate.now()))
                .map(Vinculo::getUnidadeId)
                .distinct()
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public long contarCadastrosIncompletos(UUID unidadeId) {
        return vinculoRepository.findByUnidadeIdAndSituacao(unidadeId, "ATIVO").stream()
                .filter(v -> v.vigenteEm(LocalDate.now()))
                .map(v -> pessoaRepository.findById(v.getPessoaId()).orElse(null))
                .filter(p -> p != null && (p.getDataNascimento() == null
                        || (p.getEmail() == null && p.getTelefone() == null)))
                .count();
    }

    /** Consulta nominal para uso interno de outros módulos (composição de leituras). */
    @Transactional(readOnly = true)
    public List<PessoaInfo> consultarPorIds(List<UUID> pessoaIds) {
        return pessoaRepository.findAllById(pessoaIds).stream().map(this::paraInfo).toList();
    }

    private PessoaInfo paraInfo(Pessoa p) {
        return new PessoaInfo(p.getId(), p.getNome(), p.getDataNascimento(), p.getEmail(), p.getTelefone());
    }

    /** Listagem autorizada de pessoas ativas da unidade — composição interna de vínculos. */
    /**
     * Leitura de ficha com escopo mínimo: a própria pessoa ou operador (secretaria,
     * administração ou dirigente) de unidade onde ela tem ou teve vínculo.
     */
    @Transactional(readOnly = true)
    public PessoaInfo consultarAutorizado(UUID pessoaId) {
        var conta = autorizacao.contaAtual();
        boolean propriaPessoa = conta.pessoaId() != null && conta.pessoaId().equals(pessoaId);
        boolean operador = vinculoRepository.findByPessoaId(pessoaId).stream()
                .anyMatch(v -> conta.temQualquerConcessaoEm(v.getUnidadeId(),
                        Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE));
        if (!propriaPessoa && !operador) {
            throw ErroDominio.naoAutorizado(
                    "A leitura da ficha exige ser a própria pessoa ou operador da unidade de vínculo");
        }
        return consultar(pessoaId);
    }

    @Transactional(readOnly = true)
    public List<PessoaInfo> listarAtivasDaUnidade(UUID unidadeId) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE);
        var pessoaIds = vinculoRepository.findByUnidadeIdAndSituacao(unidadeId, "ATIVO").stream()
                .map(v -> v.getPessoaId())
                .toList();
        return consultarPorIds(pessoaIds);
    }
}
