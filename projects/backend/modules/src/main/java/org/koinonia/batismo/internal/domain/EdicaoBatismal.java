package org.koinonia.batismo.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;

/**
 * Edição batismal — o evento organizado em que candidatos são batizados.
 * PLANEJADA aceita encaminhamentos; REALIZADA é o registro histórico do ato.
 */
@Entity
@Table(name = "edicao_batismal")
public class EdicaoBatismal {

    @Id
    private UUID id;

    @Column(name = "organizacao_id", nullable = false)
    private UUID organizacaoId;

    @Column(name = "unidade_id", nullable = false)
    private UUID unidadeId;

    @Column(nullable = false)
    private String titulo;

    @Column(nullable = false)
    private LocalDate data;

    private String local;

    @Column(nullable = false)
    private String status;

    @Column(name = "criado_por", nullable = false)
    private UUID criadoPor;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected EdicaoBatismal() {
    }

    public EdicaoBatismal(UUID organizacaoId, UUID unidadeId, String titulo, LocalDate data, String local,
                          UUID criadoPor) {
        this.id = UUID.randomUUID();
        this.organizacaoId = organizacaoId;
        this.unidadeId = unidadeId;
        this.titulo = titulo;
        this.data = data;
        this.local = local;
        this.status = "PLANEJADA";
        this.criadoPor = criadoPor;
        this.criadoEm = Instant.now();
    }

    public void realizar() {
        if (!"PLANEJADA".equals(status)) {
            throw ErroDominio.de(CodigoErro.EDICAO_FORA_DO_FLUXO, "status: " + status)
                    .comDetalhe("statusAtual", status);
        }
        this.status = "REALIZADA";
    }

    public void cancelar() {
        if (!"PLANEJADA".equals(status)) {
            throw ErroDominio.de(CodigoErro.EDICAO_FORA_DO_FLUXO, "status: " + status)
                    .comDetalhe("statusAtual", status);
        }
        this.status = "CANCELADA";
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

    public String getTitulo() {
        return titulo;
    }

    public LocalDate getData() {
        return data;
    }

    public String getLocal() {
        return local;
    }

    public String getStatus() {
        return status;
    }
}
