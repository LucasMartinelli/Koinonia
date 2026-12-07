package org.koinonia.pessoas.internal.app;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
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
import org.koinonia.pessoas.api.PessoasOperacoes;
import org.koinonia.pessoas.internal.domain.Pessoa;
import org.koinonia.pessoas.internal.domain.PessoaRepository;
import org.koinonia.pessoas.internal.domain.Vinculo;
import org.koinonia.pessoas.internal.domain.VinculoRepository;
import org.springframework.dao.DataIntegrityViolationException;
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
    private final CpfProtecao cpfProtecao;

    public PessoasApplicationService(PessoaRepository pessoaRepository, VinculoRepository vinculoRepository,
                                     EstruturaOperacoes estrutura, Autorizacao autorizacao, Auditoria auditoria,
                                     CpfProtecao cpfProtecao) {
        this.pessoaRepository = pessoaRepository;
        this.vinculoRepository = vinculoRepository;
        this.estrutura = estrutura;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
        this.cpfProtecao = cpfProtecao;
    }

    @Override
    public PessoaInfo cadastrar(UUID unidadeId, String nome, String categoria, LocalDate inicioVigencia,
                                LocalDate dataNascimento, String email, String telefone) {
        return cadastrarInterno(unidadeId, nome, categoria, inicioVigencia, dataNascimento, email, telefone, null);
    }

    @Override
    public PessoaInfo cadastrarComCpf(UUID unidadeId, String nome, String categoria, LocalDate inicioVigencia,
                                      LocalDate dataNascimento, String email, String telefone, String cpf) {
        return cadastrarInterno(unidadeId, nome, categoria, inicioVigencia, dataNascimento, email, telefone, cpf);
    }

    private PessoaInfo cadastrarInterno(UUID unidadeId, String nome, String categoria, LocalDate inicioVigencia,
                                        LocalDate dataNascimento, String email, String telefone, String cpf) {
        autorizacao.exigirPapelHierarquico(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE);
        if (nome == null || nome.isBlank()) {
            throw ErroDominio.validacao("nome", "nome é obrigatório");
        }
        if (categoria == null || categoria.isBlank()) {
            throw ErroDominio.validacao("categoriaVinculo", "categoria de vínculo é obrigatória");
        }
        if (inicioVigencia == null) {
            throw ErroDominio.validacao("inicioVigencia", "início de vigência do vínculo é obrigatório");
        }
        var unidade = estrutura.consultarUnidade(unidadeId);

        Pessoa pessoa = new Pessoa(nome, dataNascimento, email, telefone);
        if (cpf != null && !cpf.isBlank()) {
            definirCpfProtegido(pessoa, unidade.organizacaoId(), cpf);
        }
        try {
            pessoaRepository.saveAndFlush(pessoa);
        } catch (DataIntegrityViolationException e) {
            throw ErroDominio.de(CodigoErro.CPF_JA_CADASTRADO);
        }
        vinculoRepository.save(new Vinculo(pessoa.getId(), unidadeId, categoria, inicioVigencia));

        ContaAutenticada conta = autorizacao.contaAtual();
        auditoria.registrar(conta.contaId(), new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "PESSOA_CADASTRADA", "pessoa", pessoa.getId(), ResultadoAuditoria.SUCESSO);

        return paraInfo(pessoa);
    }

    private void definirCpfProtegido(Pessoa pessoa, UUID organizacaoId, String cpf) {
        String normalizado = cpfProtecao.normalizar(cpf);
        String hash = cpfProtecao.hash(organizacaoId.toString(), normalizado);
        pessoaRepository.findByCpfHash(hash).ifPresent(existente -> {
            if (!existente.getId().equals(pessoa.getId())) {
                throw ErroDominio.de(CodigoErro.CPF_JA_CADASTRADO);
            }
        });
        pessoa.definirCpfProtegido(hash, cpfProtecao.mascarar(normalizado));
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<PessoaInfo> localizarPorCpf(UUID organizacaoId, String cpf) {
        String normalizado;
        try {
            normalizado = cpfProtecao.normalizar(cpf);
        } catch (ErroDominio e) {
            return Optional.empty();
        }
        return pessoaRepository.findByCpfHash(cpfProtecao.hash(organizacaoId.toString(), normalizado))
                .map(this::paraInfo);
    }

    @Override
    public void completarCpf(UUID pessoaId, UUID unidadeId, UUID organizacaoId, String cpf) {
        autorizacao.exigirPapelHierarquico(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE);
        boolean vinculada = vinculoRepository.findByPessoaId(pessoaId).stream()
                .anyMatch(v -> v.getUnidadeId().equals(unidadeId) && "ATIVO".equals(v.getSituacao())
                        && v.vigenteEm(LocalDate.now()));
        if (!vinculada) {
            throw ErroDominio.de(CodigoErro.CADASTRO_PENDENTE_REVISAO);
        }
        Pessoa pessoa = pessoaRepository.findById(pessoaId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.PESSOA_NAO_ENCONTRADA));
        definirCpfProtegido(pessoa, organizacaoId, cpf);
        try {
            pessoaRepository.saveAndFlush(pessoa);
        } catch (DataIntegrityViolationException e) {
            throw ErroDominio.de(CodigoErro.CPF_JA_CADASTRADO);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public boolean cpfConfere(UUID pessoaId, UUID organizacaoId, String cpf) {
        String normalizado;
        try {
            normalizado = cpfProtecao.normalizar(cpf);
        } catch (ErroDominio e) {
            return false;
        }
        String hash = cpfProtecao.hash(organizacaoId.toString(), normalizado);
        return pessoaRepository.findById(pessoaId)
                .map(p -> hash.equals(p.getCpfHash()))
                .orElse(false);
    }

    @Override
    @Transactional(readOnly = true)
    public PessoaInfo consultar(UUID pessoaId) {
        return pessoaRepository.findById(pessoaId)
                .map(this::paraInfo)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.PESSOA_NAO_ENCONTRADA));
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
        var pessoaIds = vinculoRepository.findByUnidadeIdAndSituacao(unidadeId, "ATIVO").stream()
                .filter(v -> v.vigenteEm(LocalDate.now()))
                .map(Vinculo::getPessoaId)
                .distinct()
                .toList();
        if (pessoaIds.isEmpty()) {
            return 0;
        }
        // contagem em lote — nunca uma consulta por vínculo dentro de loop
        return pessoaRepository.findAllById(pessoaIds).stream()
                .filter(p -> p.getDataNascimento() == null || (p.getEmail() == null && p.getTelefone() == null))
                .count();
    }

    /**
     * Fonte única da política de leitura unitária básica. Presença operacional:
     * vínculo vigente ou qualquer concessão na unidade exata — sem exigir papel
     * específico nem MFA, porque a leitura unitária não é ação privilegiada.
     */
    @Override
    @Transactional(readOnly = true)
    public void exigirVinculoOuConcessaoEm(UUID unidadeId) {
        var conta = autorizacao.contaAtual();
        boolean concessionado = conta.concessoes().stream().anyMatch(c -> c.unidadeId().equals(unidadeId));
        if (concessionado) {
            return;
        }
        boolean vinculado = conta.pessoaId() != null
                && unidadesVinculadas(conta.pessoaId()).contains(unidadeId);
        if (!vinculado) {
            throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO, "A leitura exige vínculo ou concessão na unidade");
        }
    }

    /** Consulta nominal para uso interno de outros módulos (composição de leituras). */
    @Transactional(readOnly = true)
    public List<PessoaInfo> consultarPorIds(List<UUID> pessoaIds) {
        return pessoaRepository.findAllById(pessoaIds).stream().map(this::paraInfo).toList();
    }

    private PessoaInfo paraInfo(Pessoa p) {
        return new PessoaInfo(p.getId(), p.getNome(), p.getDataNascimento(), p.getEmail(), p.getTelefone());
    }

    /**
     * Leitura de ficha com escopo mínimo: a própria pessoa ou operador (secretaria,
     * administração ou dirigente) de unidade onde ela tem vínculo ATIVO e vigente.
     * Vínculo encerrado ou expirado encerra junto o acesso operacional à ficha —
     * dados pessoais não ficam expostos a unidades que a pessoa deixou.
     */
    @Transactional(readOnly = true)
    public PessoaInfo consultarAutorizado(UUID pessoaId) {
        var conta = autorizacao.contaAtual();
        boolean propriaPessoa = conta.pessoaId() != null && conta.pessoaId().equals(pessoaId);
        LocalDate hoje = LocalDate.now();
        boolean operador = vinculoRepository.findByPessoaId(pessoaId).stream()
                .filter(v -> "ATIVO".equals(v.getSituacao()) && v.vigenteEm(hoje))
                .anyMatch(v -> conta.temQualquerConcessaoEm(v.getUnidadeId(),
                        Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE));
        if (!propriaPessoa && !operador) {
            throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO,
                    "A leitura da ficha exige ser a própria pessoa ou operador da unidade de vínculo vigente");
        }
        return consultar(pessoaId);
    }

    @Transactional(readOnly = true)
    public List<PessoaInfo> listarAtivasDaUnidade(UUID unidadeId) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE);
        LocalDate hoje = LocalDate.now();
        var pessoaIds = vinculoRepository.findByUnidadeIdAndSituacao(unidadeId, "ATIVO").stream()
                .filter(v -> v.vigenteEm(hoje))
                .map(v -> v.getPessoaId())
                .toList();
        return consultarPorIds(pessoaIds);
    }

    /** Efetivação sem cerimônia de alçada — quem chama (workflow de solicitações) já autorizou. */
    @Override
    public void efetivarMudancaDeVinculo(UUID pessoaId, UUID unidadeOrigemId, UUID unidadeDestinoId,
                                         String categoria, java.time.LocalDate inicioVigencia) {
        var vinculoOrigem = vinculoRepository.findByPessoaId(pessoaId).stream()
                .filter(v -> v.getUnidadeId().equals(unidadeOrigemId) && v.vigenteEm(java.time.LocalDate.now()))
                .findFirst()
                .orElseThrow(() -> ErroDominio.de(CodigoErro.SEM_VINCULO_VIGENTE));
        vinculoOrigem.encerrar(inicioVigencia.minusDays(1));
        vinculoRepository.save(vinculoOrigem);
        var categoriaEfetiva = categoria != null ? categoria : vinculoOrigem.getCategoria();
        vinculoRepository.save(new Vinculo(pessoaId, unidadeDestinoId, categoriaEfetiva, inicioVigencia));
    }


    @Override
    public java.util.List<AniversarianteInfo> aniversariantesDoMes(UUID unidadeId, int mes) {
        autorizacao.exigirPapel(unidadeId, org.koinonia.identidade.api.Papel.SECRETARIA,
                org.koinonia.identidade.api.Papel.DIRIGENTE, org.koinonia.identidade.api.Papel.ADMINISTRACAO,
                org.koinonia.identidade.api.Papel.LIDER);
        if (mes < 1 || mes > 12) {
            throw ErroDominio.validacao("mes", "mês deve estar entre 1 e 12");
        }
        var hoje = java.time.LocalDate.now();
        var resultado = new java.util.ArrayList<AniversarianteInfo>();
        for (var vinculo : vinculoRepository.findByUnidadeId(unidadeId)) {
            if (!vinculo.getUnidadeId().equals(unidadeId) || !vinculo.vigenteEm(hoje)) {
                continue;
            }
            var pessoa = pessoaRepository.findById(vinculo.getPessoaId()).orElse(null);
            if (pessoa != null && pessoa.getDataNascimento() != null
                    && pessoa.getDataNascimento().getMonthValue() == mes) {
                resultado.add(new AniversarianteInfo(pessoa.getId(), pessoa.getNome(),
                        pessoa.getDataNascimento().getDayOfMonth(), mes));
            }
        }
        resultado.sort(java.util.Comparator.comparingInt(AniversarianteInfo::dia));
        return resultado;
    }

}
