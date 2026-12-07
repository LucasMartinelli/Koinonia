package org.koinonia.ebd.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Chamada dominical de uma sala de EBD. Uma por sala/data — correção é edição
 * da mesma chamada, nunca duplicata. Não existe chamada em recesso: o recesso
 * é da igreja inteira e bloqueia o registro antes dele nascer.
 */
@Entity
@Table(name = "chamada_ebd")
public class ChamadaEbd {

    @Id
    private UUID id;

    @Column(name = "organizacao_id", nullable = false)
    private UUID organizacaoId;

    @Column(name = "unidade_id", nullable = false)
    private UUID unidadeId;

    @Column(name = "grupo_id", nullable = false)
    private UUID grupoId;

    @Column(nullable = false)
    private LocalDate data;

    @Column(name = "registrada_por", nullable = false)
    private UUID registradaPor;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    @Column(name = "atualizado_em", nullable = false)
    private Instant atualizadoEm;

    protected ChamadaEbd() {
    }

    public ChamadaEbd(UUID organizacaoId, UUID unidadeId, UUID grupoId, LocalDate data, UUID registradaPor) {
        this.id = UUID.randomUUID();
        this.organizacaoId = organizacaoId;
        this.unidadeId = unidadeId;
        this.grupoId = grupoId;
        this.data = data;
        this.registradaPor = registradaPor;
        this.criadoEm = Instant.now();
        this.atualizadoEm = this.criadoEm;
    }

    public void tocar() {
        this.atualizadoEm = Instant.now();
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

    public UUID getGrupoId() {
        return grupoId;
    }

    public LocalDate getData() {
        return data;
    }
}
