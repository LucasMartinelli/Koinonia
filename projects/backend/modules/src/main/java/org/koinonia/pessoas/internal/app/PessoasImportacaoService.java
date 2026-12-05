package org.koinonia.pessoas.internal.app;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.Papel;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.api.DependenciasPessoaPort;
import org.koinonia.pessoas.api.PessoasImportacaoOperacoes;
import org.koinonia.pessoas.internal.domain.FamiliaMembroRepository;
import org.koinonia.pessoas.internal.domain.Pessoa;
import org.koinonia.pessoas.internal.domain.ResponsavelLegalRepository;
import org.koinonia.pessoas.internal.domain.PessoaRepository;
import org.koinonia.pessoas.internal.domain.Vinculo;
import org.koinonia.pessoas.internal.domain.VinculoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Dono das invariantes de cadastro/vínculo no fluxo de importação: o módulo de
 * importação orquestra lote e linhas, mas jamais toca entidades de pessoas.
 * Aqui vivem a criação auditada, a idempotência por chave de origem e a reversão
 * com preservação legítima — em lote, sem consulta individual por linha.
 */
@Service
@Transactional
public class PessoasImportacaoService implements PessoasImportacaoOperacoes {

    private final PessoaRepository pessoaRepository;
    private final VinculoRepository vinculoRepository;
    private final FamiliaMembroRepository familiaMembroRepository;
    private final ResponsavelLegalRepository responsavelRepository;
    private final EstruturaOperacoes estrutura;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;
    private final List<DependenciasPessoaPort> dependenciasExternas;

    public PessoasImportacaoService(PessoaRepository pessoaRepository, VinculoRepository vinculoRepository,
                                    FamiliaMembroRepository familiaMembroRepository,
                                    ResponsavelLegalRepository responsavelRepository,
                                    EstruturaOperacoes estrutura, Autorizacao autorizacao, Auditoria auditoria,
                                    List<DependenciasPessoaPort> dependenciasExternas) {
        this.pessoaRepository = pessoaRepository;
        this.vinculoRepository = vinculoRepository;
        this.familiaMembroRepository = familiaMembroRepository;
        this.responsavelRepository = responsavelRepository;
        this.estrutura = estrutura;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
        this.dependenciasExternas = dependenciasExternas;
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<UUID> pessoaIdPorIdentificadorExterno(String identificadorExterno) {
        return pessoaRepository.findByIdentificadorExterno(identificadorExterno).map(Pessoa::getId);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existeHomonimo(String nome, LocalDate dataNascimento) {
        if (dataNascimento == null || nome == null || nome.isBlank()) {
            return false;
        }
        return !pessoaRepository.findByNomeIgnoreCaseAndDataNascimento(nome.trim(), dataNascimento).isEmpty();
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, UUID> pessoaIdsPorIdentificadoresExternos(java.util.Collection<String> identificadores) {
        if (identificadores.isEmpty()) {
            return Map.of();
        }
        Map<String, UUID> resultado = new HashMap<>();
        pessoaRepository.findByIdentificadorExternoIn(identificadores).forEach(p ->
                resultado.put(p.getIdentificadorExterno(), p.getId()));
        return resultado;
    }

    @Override
    @Transactional(readOnly = true)
    public List<NomeNascimento> pessoasNascidasEm(java.util.Collection<LocalDate> datas) {
        if (datas.isEmpty()) {
            return List.of();
        }
        return pessoaRepository.findByDataNascimentoIn(datas).stream()
                .map(p -> new NomeNascimento(p.getNome(), p.getDataNascimento()))
                .toList();
    }

    @Override
    public UUID cadastrarImportado(UUID unidadeId, String categoriaVinculo, DadosPessoaImportada dados) {
        autorizacao.exigirPapelHierarquico(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE);
        var unidade = estrutura.consultarUnidade(unidadeId);
        Pessoa pessoa = new Pessoa(dados.nome(), dados.dataNascimento(), dados.email(), dados.telefone());
        pessoa.atualizar(pessoa.getNome(), pessoa.getDataNascimento(), pessoa.getEmail(), pessoa.getTelefone(),
                dados.endereco(), dados.bairro(), dados.cidade(), dados.uf(), dados.cep());
        pessoa.definirIdentificadorExterno(dados.identificadorExterno());
        pessoaRepository.save(pessoa);
        vinculoRepository.save(new Vinculo(pessoa.getId(), unidadeId, categoriaVinculo, LocalDate.now()));
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "PESSOA_IMPORTADA", "pessoa", pessoa.getId(), ResultadoAuditoria.SUCESSO);
        return pessoa.getId();
    }

    /**
     * Reversão em lote: consultas agregadas de pessoas, vínculos e dependências externas.
     * Preserva quem foi alterado após a execução, ganhou vínculos além do importado ou
     * ganhou vida própria (família, guarda legal, participação em grupo, conta de acesso);
     * remove vínculo+pessoa apenas do registro intocado. Linha cuja pessoa já não existe
     * é reportada como INEXISTENTE — já está naturalmente revertida.
     */
    @Override
    public Map<UUID, DestinoReversao> reverterPessoasImportadas(List<UUID> pessoaIds, Instant executadoEm) {
        Map<UUID, DestinoReversao> resultado = new HashMap<>();
        if (pessoaIds.isEmpty()) {
            return resultado;
        }
        Map<UUID, Pessoa> pessoas = new HashMap<>();
        pessoaRepository.findAllById(pessoaIds).forEach(p -> pessoas.put(p.getId(), p));
        Map<UUID, List<Vinculo>> vinculosPorPessoa = new HashMap<>();
        vinculoRepository.findByPessoaIdIn(pessoaIds).forEach(v ->
                vinculosPorPessoa.computeIfAbsent(v.getPessoaId(), k -> new ArrayList<>()).add(v));

        // vida própria consultada em lote por natureza de dependência — nunca por pessoa
        java.util.Set<UUID> comVidaPropria = new java.util.HashSet<>();
        familiaMembroRepository.findByPessoaIdIn(pessoaIds).forEach(m -> comVidaPropria.add(m.getPessoaId()));
        responsavelRepository.findByDependenteIdIn(pessoaIds).forEach(r -> comVidaPropria.add(r.getDependenteId()));
        responsavelRepository.findByResponsavelIdIn(pessoaIds).forEach(r -> comVidaPropria.add(r.getResponsavelId()));
        for (DependenciasPessoaPort porta : dependenciasExternas) {
            comVidaPropria.addAll(porta.pessoasComDependencias(pessoaIds));
        }

        List<Pessoa> removerPessoas = new ArrayList<>();
        List<Vinculo> removerVinculos = new ArrayList<>();
        for (UUID pessoaId : pessoaIds) {
            Pessoa pessoa = pessoas.get(pessoaId);
            if (pessoa == null) {
                resultado.put(pessoaId, DestinoReversao.INEXISTENTE);
                continue;
            }
            boolean modificada = pessoa.getAtualizadoEm() != null
                    && executadoEm != null
                    && pessoa.getAtualizadoEm().isAfter(executadoEm);
            var vinculos = vinculosPorPessoa.getOrDefault(pessoaId, List.of());
            if (modificada || vinculos.size() > 1 || comVidaPropria.contains(pessoaId)) {
                resultado.put(pessoaId, DestinoReversao.PRESERVADA);
                continue;
            }
            removerVinculos.addAll(vinculos);
            removerPessoas.add(pessoa);
            resultado.put(pessoaId, DestinoReversao.REVERTIDA);
        }
        vinculoRepository.deleteAll(removerVinculos);
        pessoaRepository.deleteAll(removerPessoas);
        return resultado;
    }
}
