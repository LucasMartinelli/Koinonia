package org.koinonia.secretaria.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;

/**
 * Solicitação processual — trâmite com custódia decisória. O tipo define o
 * pipeline de etapas; cada avanço transfera a custódia ao nível seguinte.
 * A conclusão (nunca a criação) dispara os efeitos organizacionais: transferência
 * só muda o vínculo no aceite do destino, documento só se emite com solicitação
 * concluída quando o tipo documental exige.
 */
@Entity
@Table(name = "solicitacao")
public class Solicitacao {

    @Id
    private UUID id;

    @Column(name = "organizacao_id", nullable = false)
    private UUID organizacaoId;

    @Column(nullable = false)
    private String tipo;

    @Column(name = "pessoa_id", nullable = false)
    private UUID pessoaId;

    @Column(name = "unidade_origem_id", nullable = false)
    private UUID unidadeOrigemId;

    @Column(name = "unidade_destino_id")
    private UUID unidadeDestinoId;

    @Column(nullable = false)
    private String status;

    @Column(nullable = false)
    private String etapa;

    @Column(name = "custodia_unidade_id", nullable = false)
    private UUID custodiaUnidadeId;

    private String detalhe;

    @Column(name = "motivo_encerramento")
    private String motivoEncerramento;

    @Column(name = "criado_por", nullable = false)
    private UUID criadoPor;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    @Column(name = "concluido_em")
    private Instant concluidoEm;

    protected Solicitacao() {
    }

    public Solicitacao(UUID organizacaoId, String tipo, UUID pessoaId, UUID unidadeOrigemId,
                       UUID unidadeDestinoId, String etapaInicial, UUID custodiaInicial, String detalhe, UUID criadoPor) {
        this.id = UUID.randomUUID();
        this.organizacaoId = organizacaoId;
        this.tipo = tipo;
        this.pessoaId = pessoaId;
        this.unidadeOrigemId = unidadeOrigemId;
        this.unidadeDestinoId = unidadeDestinoId;
        this.status = "ABERTA";
        this.etapa = etapaInicial;
        this.custodiaUnidadeId = custodiaInicial;
        this.detalhe = detalhe;
        this.criadoPor = criadoPor;
        this.criadoEm = Instant.now();
    }

    public boolean aberta() {
        return "ABERTA".equals(status);
    }

    private void exigirAberta() {
        if (!aberta()) {
            throw ErroDominio.de(CodigoErro.SOLICITACAO_ENCERRADA, "status: " + status)
                    .comDetalhe("statusAtual", status);
        }
    }

    /** Avança o pipeline — custódia passa à próxima etapa. */
    public void avancar(String proximaEtapa, UUID proximaCustodia) {
        exigirAberta();
        this.etapa = proximaEtapa;
        this.custodiaUnidadeId = proximaCustodia;
    }

    /** Devolução ao início do pipeline com motivo — origem corrige ou cancela. */
    public void devolver(String etapaInicial, UUID custodiaInicial, String motivo) {
        exigirAberta();
        if (motivo == null || motivo.isBlank()) {
            throw ErroDominio.validacao("parecer", "parecer da devolução é obrigatório");
        }
        this.etapa = etapaInicial;
        this.custodiaUnidadeId = custodiaInicial;
        this.motivoEncerramento = motivo.trim();
    }

    public void concluir() {
        exigirAberta();
        this.status = "CONCLUIDA";
        this.concluidoEm = Instant.now();
    }

    public void recusar(String motivo) {
        exigirAberta();
        if (motivo == null || motivo.isBlank()) {
            throw ErroDominio.validacao("parecer", "parecer da recusa é obrigatório");
        }
        this.status = "RECUSADA";
        this.motivoEncerramento = motivo.trim();
        this.concluidoEm = Instant.now();
    }

    public void cancelar() {
        exigirAberta();
        this.status = "CANCELADA";
        this.concluidoEm = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getOrganizacaoId() {
        return organizacaoId;
    }

    public String getTipo() {
        return tipo;
    }

    public UUID getPessoaId() {
        return pessoaId;
    }

    public UUID getUnidadeOrigemId() {
        return unidadeOrigemId;
    }

    public UUID getUnidadeDestinoId() {
        return unidadeDestinoId;
    }

    public String getStatus() {
        return status;
    }

    public String getEtapa() {
        return etapa;
    }

    public UUID getCustodiaUnidadeId() {
        return custodiaUnidadeId;
    }

    public String getDetalhe() {
        return detalhe;
    }

    public String getMotivoEncerramento() {
        return motivoEncerramento;
    }

    public Instant getCriadoEm() {
        return criadoEm;
    }
}
