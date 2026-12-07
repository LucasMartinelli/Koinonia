package org.koinonia.secretaria.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/**
 * Item da trilha da solicitação — cada ato com ator, nível e parecer.
 * A trilha é append-only: correções são novos atos, nunca edição de histórico.
 */
@Entity
@Table(name = "solicitacao_trilha")
public class SolicitacaoTrilha {

    @Id
    private UUID id;

    @Column(name = "solicitacao_id", nullable = false)
    private UUID solicitacaoId;

    @Column(name = "ator_conta_id", nullable = false)
    private UUID atorContaId;

    @Column(name = "unidade_id", nullable = false)
    private UUID unidadeId;

    @Column(nullable = false)
    private String acao;

    @Column(nullable = false)
    private String etapa;

    private String parecer;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected SolicitacaoTrilha() {
    }

    public SolicitacaoTrilha(UUID solicitacaoId, UUID atorContaId, UUID unidadeId, String acao,
                             String etapa, String parecer) {
        this.id = UUID.randomUUID();
        this.solicitacaoId = solicitacaoId;
        this.atorContaId = atorContaId;
        this.unidadeId = unidadeId;
        this.acao = acao;
        this.etapa = etapa;
        this.parecer = parecer;
        this.criadoEm = Instant.now();
    }

    public String getAcao() {
        return acao;
    }

    public String getEtapa() {
        return etapa;
    }

    public UUID getUnidadeId() {
        return unidadeId;
    }

    public String getParecer() {
        return parecer;
    }

    public Instant getCriadoEm() {
        return criadoEm;
    }
}
