package org.koinonia.batismo.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;

/**
 * Candidato ao batismo ou à reconciliação — pipeline pastoral:
 * INSCRITO → EM_PREPARACAO → APTO → ENCAMINHADO (para edição) → CONCLUIDO.
 * DESISTENTE é saída terminal com registro. Reconciliação percorre o mesmo
 * funil de validação, sem nova imersão.
 */
@Entity
@Table(name = "candidato_batismo")
public class CandidatoBatismo {

    @Id
    private UUID id;

    @Column(name = "organizacao_id", nullable = false)
    private UUID organizacaoId;

    @Column(name = "unidade_id", nullable = false)
    private UUID unidadeId;

    @Column(name = "pessoa_id", nullable = false)
    private UUID pessoaId;

    @Column(name = "tipo_entrada", nullable = false)
    private String tipoEntrada;

    @Column(nullable = false)
    private String etapa;

    @Column(name = "edicao_id")
    private UUID edicaoId;

    private String observacao;

    @Column(name = "inscrito_por", nullable = false)
    private UUID inscritoPor;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    @Column(name = "concluido_em")
    private Instant concluidoEm;

    protected CandidatoBatismo() {
    }

    public CandidatoBatismo(UUID organizacaoId, UUID unidadeId, UUID pessoaId, String tipoEntrada,
                            String observacao, UUID inscritoPor) {
        this.id = UUID.randomUUID();
        this.organizacaoId = organizacaoId;
        this.unidadeId = unidadeId;
        this.pessoaId = pessoaId;
        this.tipoEntrada = tipoEntrada;
        this.etapa = "INSCRITO";
        this.observacao = observacao;
        this.inscritoPor = inscritoPor;
        this.criadoEm = Instant.now();
    }

    public void avancarPara(String novaEtapa, String esperada) {
        if (!esperada.equals(etapa)) {
            throw ErroDominio.de(CodigoErro.CANDIDATO_FORA_DO_FLUXO, "etapa atual: " + etapa)
                    .comDetalhe("etapaAtual", etapa);
        }
        this.etapa = novaEtapa;
    }

    public void encaminharParaEdicao(UUID edicaoId) {
        if (!"APTO".equals(etapa)) {
            throw ErroDominio.de(CodigoErro.CANDIDATO_FORA_DO_FLUXO, "encaminhamento exige APTO, atual: " + etapa)
                    .comDetalhe("etapaAtual", etapa);
        }
        this.edicaoId = edicaoId;
        this.etapa = "ENCAMINHADO";
    }

    public void concluir() {
        if (!"ENCAMINHADO".equals(etapa) && !"APTO".equals(etapa)) {
            throw ErroDominio.de(CodigoErro.CANDIDATO_FORA_DO_FLUXO, "conclusão com etapa: " + etapa)
                    .comDetalhe("etapaAtual", etapa);
        }
        this.etapa = "CONCLUIDO";
        this.concluidoEm = Instant.now();
    }

    public void desistir() {
        this.etapa = "DESISTENTE";
        this.concluidoEm = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getOrganizacaoId() {
        return organizacaoId;
    }

    public UUID getUnidadeId() {
        return unidadeId;
    }

    public UUID getPessoaId() {
        return pessoaId;
    }

    public String getTipoEntrada() {
        return tipoEntrada;
    }

    public String getEtapa() {
        return etapa;
    }

    public UUID getEdicaoId() {
        return edicaoId;
    }

    public String getObservacao() {
        return observacao;
    }
}
