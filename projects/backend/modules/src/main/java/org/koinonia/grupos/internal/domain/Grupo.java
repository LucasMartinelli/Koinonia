package org.koinonia.grupos.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/**
 * Grupo de pessoas de uma unidade: departamento, equipe, classe, conjunto...
 * O tipo é código da configuração ministerial.
 */
@Entity
@Table(name = "grupo")
public class Grupo {

    @Id
    private UUID id;

    @Column(name = "unidade_id", nullable = false)
    private UUID unidadeId;

    @Column(nullable = false)
    private String tipo;

    @Column(nullable = false)
    private String nome;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected Grupo() {
    }

    public Grupo(UUID unidadeId, String tipo, String nome) {
        if (nome == null || nome.isBlank()) {
            throw new IllegalArgumentException("nome do grupo é obrigatório");
        }
        this.id = UUID.randomUUID();
        this.unidadeId = unidadeId;
        this.tipo = tipo;
        this.nome = nome.trim();
        this.criadoEm = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getUnidadeId() {
        return unidadeId;
    }

    public String getTipo() {
        return tipo;
    }

    public String getNome() {
        return nome;
    }
}
