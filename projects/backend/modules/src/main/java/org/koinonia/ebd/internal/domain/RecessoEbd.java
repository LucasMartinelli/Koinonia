package org.koinonia.ebd.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Recesso da EBD da igreja numa data — bloqueia chamada e não conta falta.
 */
@Entity
@Table(name = "recesso_ebd")
public class RecessoEbd {

    @Id
    private UUID id;

    @Column(name = "organizacao_id", nullable = false)
    private UUID organizacaoId;

    @Column(name = "unidade_id", nullable = false)
    private UUID unidadeId;

    @Column(nullable = false)
    private LocalDate data;

    @Column(nullable = false)
    private String motivo;

    @Column(name = "criado_por", nullable = false)
    private UUID criadoPor;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected RecessoEbd() {
    }

    public RecessoEbd(UUID organizacaoId, UUID unidadeId, LocalDate data, String motivo, UUID criadoPor) {
        this.id = UUID.randomUUID();
        this.organizacaoId = organizacaoId;
        this.unidadeId = unidadeId;
        this.data = data;
        this.motivo = motivo;
        this.criadoPor = criadoPor;
        this.criadoEm = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getUnidadeId() {
        return unidadeId;
    }

    public LocalDate getData() {
        return data;
    }

    public String getMotivo() {
        return motivo;
    }
}
