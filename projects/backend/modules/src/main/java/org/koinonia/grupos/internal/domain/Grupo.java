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

    /** Departamento ao qual o coletivo pertence — base do recorte de alçada departamental. */
    @Column
    private String departamento;

    /** Dissolução é lógica, nunca destrutiva: histórico de vínculos e escalas preservado. */
    @Column(name = "encerrado_em")
    private java.time.Instant encerradoEm;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected Grupo() {
    }

    public Grupo(UUID unidadeId, String tipo, String nome, String departamento) {
        if (nome == null || nome.isBlank()) {
            throw new IllegalArgumentException("nome do grupo é obrigatório");
        }
        this.id = UUID.randomUUID();
        this.unidadeId = unidadeId;
        this.tipo = tipo;
        this.nome = nome.trim();
        this.departamento = departamento;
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

    public String getDepartamento() {
        return departamento;
    }

    public java.time.Instant getEncerradoEm() {
        return encerradoEm;
    }

    public boolean ativo() {
        return encerradoEm == null;
    }

    public void definirDepartamento(String departamento) {
        this.departamento = departamento;
    }

    public void dissolver() {
        this.encerradoEm = java.time.Instant.now();
    }
}
