package org.koinonia.agenda.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/**
 * Registro de ciência explícita: uma linha por aviso+pessoa. A unicidade física
 * torna a repetição idempotente por natureza — registrar duas vezes é no-op.
 */
@Entity
@Table(name = "ciencia_aviso")
public class CienciaAviso {

    @Id
    private UUID id;

    @Column(name = "aviso_id", nullable = false)
    private UUID avisoId;

    @Column(name = "pessoa_id", nullable = false)
    private UUID pessoaId;

    @Column(name = "registrado_em", nullable = false)
    private Instant registradoEm;

    protected CienciaAviso() {
    }

    public CienciaAviso(UUID avisoId, UUID pessoaId) {
        this.id = UUID.randomUUID();
        this.avisoId = avisoId;
        this.pessoaId = pessoaId;
        this.registradoEm = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getAvisoId() {
        return avisoId;
    }

    public UUID getPessoaId() {
        return pessoaId;
    }

    public Instant getRegistradoEm() {
        return registradoEm;
    }
}
