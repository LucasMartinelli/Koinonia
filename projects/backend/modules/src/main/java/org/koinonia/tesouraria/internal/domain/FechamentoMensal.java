package org.koinonia.tesouraria.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;

/**
 * Fechamento mensal da unidade — a máquina de estados da prestação de contas:
 * ABERTO aceita lançamentos; PRESTADO trava o mês e aguarda o superior;
 * APROVADO é terminal. Transições inválidas são erro de domínio, nunca no-op.
 */
@Entity
@Table(name = "fechamento_mensal")
public class FechamentoMensal {

    @Id
    private UUID id;

    @Column(name = "organizacao_id", nullable = false)
    private UUID organizacaoId;

    @Column(name = "unidade_id", nullable = false)
    private UUID unidadeId;

    @Column(nullable = false)
    private int ano;

    @Column(nullable = false)
    private int mes;

    @Column(nullable = false)
    private String status;

    @Column(name = "prestado_em")
    private Instant prestadoEm;

    @Column(name = "aprovado_em")
    private Instant aprovadoEm;

    @Column(name = "aprovado_por")
    private UUID aprovadoPor;

    private String observacao;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected FechamentoMensal() {
    }

    public FechamentoMensal(UUID organizacaoId, UUID unidadeId, int ano, int mes) {
        this.id = UUID.randomUUID();
        this.organizacaoId = organizacaoId;
        this.unidadeId = unidadeId;
        this.ano = ano;
        this.mes = mes;
        this.status = "ABERTO";
        this.criadoEm = Instant.now();
    }

    public boolean aberto() {
        return "ABERTO".equals(status);
    }

    public void prestar() {
        if (!aberto()) {
            throw ErroDominio.de(CodigoErro.FECHAMENTO_NAO_ABERTO, "status atual: " + status)
                    .comDetalhe("statusAtual", status);
        }
        this.status = "PRESTADO";
        this.prestadoEm = Instant.now();
    }

    public void aprovar(UUID aprovadoPor) {
        if (!"PRESTADO".equals(status)) {
            throw ErroDominio.de(CodigoErro.FECHAMENTO_NAO_PRESTADO, "status atual: " + status)
                    .comDetalhe("statusAtual", status);
        }
        this.status = "APROVADO";
        this.aprovadoEm = Instant.now();
        this.aprovadoPor = aprovadoPor;
    }

    public UUID getId() {
        return id;
    }

    public UUID getUnidadeId() {
        return unidadeId;
    }

    public int getAno() {
        return ano;
    }

    public int getMes() {
        return mes;
    }

    public String getStatus() {
        return status;
    }

    public Instant getPrestadoEm() {
        return prestadoEm;
    }

    public Instant getAprovadoEm() {
        return aprovadoEm;
    }
}
