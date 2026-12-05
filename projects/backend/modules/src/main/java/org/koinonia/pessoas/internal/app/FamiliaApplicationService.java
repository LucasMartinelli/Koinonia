package org.koinonia.pessoas.internal.app;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.Papel;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.koinonia.pessoas.internal.domain.Familia;
import org.koinonia.pessoas.internal.domain.FamiliaMembro;
import org.koinonia.pessoas.internal.domain.FamiliaMembroRepository;
import org.koinonia.pessoas.internal.domain.FamiliaRepository;
import org.koinonia.pessoas.internal.domain.PessoaRepository;
import org.koinonia.pessoas.internal.domain.ResponsavelLegal;
import org.koinonia.pessoas.internal.domain.ResponsavelLegalRepository;
import org.koinonia.pessoas.internal.domain.VinculoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Famílias e responsáveis legais. Família não implica permissão de acesso, e a
 * guarda legal não confere login nem concessão — são registros pastorais/legais.
 */
@Service
@Transactional
public class FamiliaApplicationService {

    private final FamiliaRepository familiaRepository;
    private final FamiliaMembroRepository membroRepository;
    private final ResponsavelLegalRepository responsavelRepository;
    private final PessoaRepository pessoaRepository;
    private final VinculoRepository vinculoRepository;
    private final EstruturaOperacoes estrutura;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;

    public FamiliaApplicationService(FamiliaRepository familiaRepository, FamiliaMembroRepository membroRepository,
                                     ResponsavelLegalRepository responsavelRepository, PessoaRepository pessoaRepository,
                                     VinculoRepository vinculoRepository, EstruturaOperacoes estrutura,
                                     Autorizacao autorizacao, Auditoria auditoria) {
        this.familiaRepository = familiaRepository;
        this.membroRepository = membroRepository;
        this.responsavelRepository = responsavelRepository;
        this.pessoaRepository = pessoaRepository;
        this.vinculoRepository = vinculoRepository;
        this.estrutura = estrutura;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
    }

    public Familia criarFamilia(UUID unidadeId, String nome, List<MembroFamilia> membros) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO);
        if (membros == null || membros.isEmpty()) {
            throw ErroDominio.validacao("membros", "a família precisa de ao menos um membro");
        }
        var unidade = estrutura.consultarUnidade(unidadeId);
        Familia familia = familiaRepository.save(new Familia(unidade.organizacaoId(), nome));
        for (MembroFamilia membro : membros) {
            pessoaRepository.findById(membro.pessoaId())
                    .orElseThrow(() -> ErroDominio.validacao("pessoaId", "pessoa não encontrada")
                            .comDetalhe("pessoaId", membro.pessoaId()));
            membroRepository.save(new FamiliaMembro(familia.getId(), membro.pessoaId(), membro.papel()));
        }
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "FAMILIA_CRIADA", "familia", familia.getId(), ResultadoAuditoria.SUCESSO);
        return familia;
    }

    public FamiliaMembro adicionarMembro(UUID familiaId, UUID pessoaId, String papel) {
        Familia familia = familiaRepository.findById(familiaId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.FAMILIA_NAO_ENCONTRADA));
        UUID unidadeId = unidadeDaFamilia(familiaId);
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO);
        pessoaRepository.findById(pessoaId)
                .orElseThrow(() -> ErroDominio.validacao("pessoaId", "pessoa não encontrada"));
        boolean jaMembro = membroRepository.findByFamiliaId(familiaId).stream()
                .anyMatch(m -> m.getPessoaId().equals(pessoaId));
        if (jaMembro) {
            throw ErroDominio.de(CodigoErro.MEMBRO_FAMILIA_DUPLICADO);
        }
        return membroRepository.save(new FamiliaMembro(familiaId, pessoaId, papel));
    }

    public ResponsavelLegal registrarResponsavel(UUID dependenteId, UUID responsavelId, String tipo,
                                                 LocalDate inicioVigencia) {
        if (dependenteId.equals(responsavelId)) {
            throw ErroDominio.validacao("responsavelId", "dependente e responsável não podem ser a mesma pessoa");
        }
        pessoaRepository.findById(dependenteId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.PESSOA_NAO_ENCONTRADA));
        pessoaRepository.findById(responsavelId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.PESSOA_NAO_ENCONTRADA));
        UUID unidadeId = unidadeAtivaDaPessoa(dependenteId);
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO);
        if (tipo == null || tipo.isBlank()) {
            throw ErroDominio.validacao("tipoResponsabilidade", "tipo de responsabilidade é obrigatório");
        }
        boolean jaVigente = responsavelRepository.findByDependenteId(dependenteId).stream()
                .anyMatch(r -> r.getResponsavelId().equals(responsavelId) && r.vigenteEm(LocalDate.now()));
        if (jaVigente) {
            throw ErroDominio.de(CodigoErro.RESPONSAVEL_DUPLICADO);
        }
        return responsavelRepository.save(new ResponsavelLegal(dependenteId, responsavelId, tipo, inicioVigencia));
    }

    /** Unidade operacional da família: a unidade de vínculo ativo do primeiro membro. */
    private UUID unidadeDaFamilia(UUID familiaId) {
        return membroRepository.findByFamiliaId(familiaId).stream()
                .findFirst()
                .map(m -> unidadeAtivaDaPessoa(m.getPessoaId()))
                .orElseThrow(() -> ErroDominio.de(CodigoErro.FAMILIA_NAO_ENCONTRADA));
    }

    private UUID unidadeAtivaDaPessoa(UUID pessoaId) {
        return vinculoRepository.findByPessoaId(pessoaId).stream()
                .filter(v -> v.vigenteEm(LocalDate.now()))
                .findFirst()
                .map(v -> v.getUnidadeId())
                .orElseThrow(() -> ErroDominio.de(CodigoErro.SEM_VINCULO_VIGENTE));
    }

    public record MembroFamilia(UUID pessoaId, String papel) {
    }

    /** Contagem de membros para a resposta de criação — composição interna do módulo. */
    @Transactional(readOnly = true)
    public int contarMembros(UUID familiaId) {
        return membroRepository.findByFamiliaId(familiaId).size();
    }

    /** Responsáveis legais vigentes do dependente — leitura autorizada no serviço. */
    @Transactional(readOnly = true)
    public List<ResponsavelLegal> responsaveisDoDependente(UUID dependenteId) {
        var conta = autorizacao.contaAtual();
        boolean propriaPessoa = dependenteId.equals(conta.pessoaId());
        boolean responsavelVigente = conta.pessoaId() != null
                && responsavelRepository.findByDependenteId(dependenteId).stream()
                        .anyMatch(r -> r.getResponsavelId().equals(conta.pessoaId())
                                && r.vigenteEm(LocalDate.now()));
        LocalDate hoje = LocalDate.now();
        boolean operador = vinculoRepository.findByPessoaId(dependenteId).stream()
                .filter(v -> "ATIVO".equals(v.getSituacao()) && v.vigenteEm(hoje))
                .anyMatch(v -> conta.temQualquerConcessaoEm(v.getUnidadeId(),
                        Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE));
        if (!propriaPessoa && !responsavelVigente && !operador) {
            throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO,
                    "A consulta de responsáveis exige ser o dependente, seu responsável vigente ou operador da unidade de vínculo vigente");
        }
        return responsavelRepository.findByDependenteId(dependenteId);
    }
}
