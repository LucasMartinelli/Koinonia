package org.koinonia.batismo.internal.app;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.koinonia.batismo.internal.domain.CandidatoBatismo;
import org.koinonia.batismo.internal.domain.CandidatoBatismoRepository;
import org.koinonia.batismo.internal.domain.EdicaoBatismal;
import org.koinonia.batismo.internal.domain.EdicaoBatismalRepository;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.Papel;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.koinonia.pessoas.api.PessoasOperacoes;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Pipeline de batismo e reconciliação. A inscrição é secretarial, a validação
 * das etapas é pastoral (direção), e a edição batismal é o evento organizador.
 * A conclusão registra o ato — a mudança de vínculo e o certificado são atos
 * secretariais consequentes, com a matriz documental já existente.
 */
@Service
@Transactional
public class BatismoApplicationService {

    private final CandidatoBatismoRepository candidatos;
    private final EdicaoBatismalRepository edicoes;
    private final EstruturaOperacoes estrutura;
    private final PessoasOperacoes pessoas;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;

    public BatismoApplicationService(CandidatoBatismoRepository candidatos, EdicaoBatismalRepository edicoes,
                                     EstruturaOperacoes estrutura, PessoasOperacoes pessoas,
                                     Autorizacao autorizacao, Auditoria auditoria) {
        this.candidatos = candidatos;
        this.edicoes = edicoes;
        this.estrutura = estrutura;
        this.pessoas = pessoas;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
    }

    public CandidatoBatismo inscrever(UUID unidadeId, UUID pessoaId, String tipoEntrada, String observacao) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.DIRIGENTE, Papel.ADMINISTRACAO);
        if (!"BATISMO".equals(tipoEntrada) && !"RECONCILIACAO".equals(tipoEntrada)) {
            throw ErroDominio.validacao("tipoEntrada", "tipo de entrada deve ser BATISMO ou RECONCILIACAO");
        }
        if (!pessoas.unidadesVinculadas(pessoaId).contains(unidadeId)) {
            throw ErroDominio.de(CodigoErro.SEM_VINCULO_VIGENTE).comDetalhe("pessoaId", pessoaId.toString());
        }
        if (candidatos.existsByPessoaIdAndEtapaIn(pessoaId,
                List.of("INSCRITO", "EM_PREPARACAO", "APTO", "ENCAMINHADO"))) {
            throw ErroDominio.de(CodigoErro.CANDIDATO_DUPLICADO);
        }
        var unidade = estrutura.consultarUnidade(unidadeId);
        var conta = autorizacao.contaAtual();
        var candidato = candidatos.save(new CandidatoBatismo(unidade.organizacaoId(), unidadeId, pessoaId,
                tipoEntrada, observacao, conta.contaId()));
        auditoria.registrar(conta.contaId(), new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "CANDIDATO_INSCRITO", "candidato_batismo", candidato.getId(), ResultadoAuditoria.SUCESSO);
        return candidato;
    }

    /** Avanço pastoral de etapa — validação é da direção, não da secretaria. */
    public CandidatoBatismo avancar(UUID candidatoId, String novaEtapa, String etapaEsperada) {
        var candidato = exigirCandidato(candidatoId);
        autorizacao.exigirPapel(candidato.getUnidadeId(), Papel.DIRIGENTE, Papel.ADMINISTRACAO);
        candidato.avancarPara(novaEtapa, etapaEsperada);
        candidatos.save(candidato);
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(candidato.getOrganizacaoId(), candidato.getUnidadeId(), null),
                "CANDIDATO_AVANCOU", "candidato_batismo", candidatoId, ResultadoAuditoria.SUCESSO);
        return candidato;
    }

    public EdicaoBatismal criarEdicao(UUID unidadeId, String titulo, LocalDate data, String local) {
        autorizacao.exigirPapel(unidadeId, Papel.DIRIGENTE, Papel.SECRETARIA, Papel.ADMINISTRACAO);
        var unidade = estrutura.consultarUnidade(unidadeId);
        var conta = autorizacao.contaAtual();
        var edicao = edicoes.save(new EdicaoBatismal(unidade.organizacaoId(), unidadeId, titulo, data, local,
                conta.contaId()));
        auditoria.registrar(conta.contaId(), new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "EDICAO_CRIADA", "edicao_batismal", edicao.getId(), ResultadoAuditoria.SUCESSO);
        return edicao;
    }

    /** Encaminha candidato apto para a edição — vaga confirmada no evento. */
    public CandidatoBatismo encaminhar(UUID candidatoId, UUID edicaoId) {
        var candidato = exigirCandidato(candidatoId);
        autorizacao.exigirPapel(candidato.getUnidadeId(), Papel.DIRIGENTE, Papel.ADMINISTRACAO);
        var edicao = edicoes.findById(edicaoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.EDICAO_NAO_ENCONTRADA));
        if (!"PLANEJADA".equals(edicao.getStatus())) {
            throw ErroDominio.de(CodigoErro.EDICAO_FORA_DO_FLUXO)
                    .comDetalhe("statusAtual", edicao.getStatus());
        }
        candidato.encaminharParaEdicao(edicaoId);
        candidatos.save(candidato);
        return candidato;
    }

    /** Realiza a edição e conclui os candidatos encaminhados — o ato batismal consumado. */
    public EdicaoBatismal realizarEdicao(UUID edicaoId) {
        var edicao = edicoes.findById(edicaoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.EDICAO_NAO_ENCONTRADA));
        autorizacao.exigirPapel(edicao.getUnidadeId(), Papel.DIRIGENTE, Papel.ADMINISTRACAO);
        autorizacao.exigirSegundoFator();
        edicao.realizar();
        edicoes.save(edicao);
        for (var candidato : candidatos.findByEdicaoId(edicaoId)) {
            if ("ENCAMINHADO".equals(candidato.getEtapa())) {
                candidato.concluir();
                candidatos.save(candidato);
            }
        }
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(edicao.getOrganizacaoId(), edicao.getUnidadeId(), null),
                "EDICAO_REALIZADA", "edicao_batismal", edicaoId, ResultadoAuditoria.SUCESSO);
        return edicao;
    }

    public CandidatoBatismo desistencia(UUID candidatoId) {
        var candidato = exigirCandidato(candidatoId);
        autorizacao.exigirPapel(candidato.getUnidadeId(), Papel.DIRIGENTE, Papel.SECRETARIA, Papel.ADMINISTRACAO);
        candidato.desistir();
        candidatos.save(candidato);
        return candidato;
    }

    @Transactional(readOnly = true)
    public List<CandidatoBatismo> candidatosDaUnidade(UUID unidadeId) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.DIRIGENTE, Papel.ADMINISTRACAO);
        return candidatos.findByUnidadeIdOrderByCriadoEm(unidadeId);
    }

    @Transactional(readOnly = true)
    public List<EdicaoBatismal> edicoesDaUnidade(UUID unidadeId) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.DIRIGENTE, Papel.ADMINISTRACAO);
        return edicoes.findByUnidadeIdOrderByDataDesc(unidadeId);
    }

    private CandidatoBatismo exigirCandidato(UUID candidatoId) {
        return candidatos.findById(candidatoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.CANDIDATO_NAO_ENCONTRADO));
    }
}
