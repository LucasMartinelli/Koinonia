package org.koinonia.pessoas.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/** Membro de uma família, com papel livre (código da configuração ministerial). */
@Entity
@Table(name = "familia_membro")
public class FamiliaMembro {

    @Id
    private UUID id;

    @Column(name = "familia_id", nullable = false)
    private UUID familiaId;

    @Column(name = "pessoa_id", nullable = false)
    private UUID pessoaId;

    @Column(nullable = false)
    private String papel;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected FamiliaMembro() {
    }

    public FamiliaMembro(UUID familiaId, UUID pessoaId, String papel) {
        this.id = UUID.randomUUID();
        this.familiaId = familiaId;
        this.pessoaId = pessoaId;
        this.papel = papel;
        this.criadoEm = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getFamiliaId() {
        return familiaId;
    }

    public UUID getPessoaId() {
        return pessoaId;
    }

    public String getPapel() {
        return papel;
    }
}
