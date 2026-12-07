package org.koinonia.ebd.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;

/**
 * Pedido trimestral de revistas da igreja — ritmo trimestral da editora.
 * ABERTO aceita ajustes; ENVIADO congela o snapshot do que foi pedido.
 */
@Entity
@Table(name = "pedido_revista")
public class PedidoRevista {

    @Id
    private UUID id;

    @Column(name = "organizacao_id", nullable = false)
    private UUID organizacaoId;

    @Column(name = "unidade_id", nullable = false)
    private UUID unidadeId;

    @Column(nullable = false)
    private int ano;

    @Column(nullable = false)
    private int trimestre;

    @Column(nullable = false)
    private String status;

    @Column(name = "enviado_em")
    private Instant enviadoEm;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected PedidoRevista() {
    }

    public PedidoRevista(UUID organizacaoId, UUID unidadeId, int ano, int trimestre) {
        this.id = UUID.randomUUID();
        this.organizacaoId = organizacaoId;
        this.unidadeId = unidadeId;
        this.ano = ano;
        this.trimestre = trimestre;
        this.status = "ABERTO";
        this.criadoEm = Instant.now();
    }

    public boolean aberto() {
        return "ABERTO".equals(status);
    }

    public void exigirAberto() {
        if (!aberto()) {
            throw ErroDominio.de(CodigoErro.PEDIDO_JA_ENVIADO)
                    .comDetalhe("statusAtual", status);
        }
    }

    public void enviar() {
        exigirAberto();
        this.status = "ENVIADO";
        this.enviadoEm = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getOrganizacaoId() {
        return organizacaoId;
    }

    public int getAno() {
        return ano;
    }

    public int getTrimestre() {
        return trimestre;
    }

    public String getStatus() {
        return status;
    }

    public Instant getEnviadoEm() {
        return enviadoEm;
    }
}
