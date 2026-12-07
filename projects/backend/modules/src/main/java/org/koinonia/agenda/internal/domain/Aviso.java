package org.koinonia.agenda.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Aviso segmentado com validade e ciência explícita opcional. Revogação não apaga
 * histórico: o status muda e a caixa de avisos para de exibir.
 */
@Entity
@Table(name = "aviso")
public class Aviso {

    @Id
    private UUID id;

    @Column(name = "organizacao_id", nullable = false)
    private UUID organizacaoId;

    @Column(name = "unidade_origem_id", nullable = false)
    private UUID unidadeOrigemId;

    @Column(nullable = false)
    private String titulo;

    @Column(nullable = false)
    private String corpo;

    @Column(nullable = false)
    private String audiencia;

    @Column(name = "grupo_id")
    private UUID grupoId;

    @Column
    private String departamento;

    @Column(name = "exige_ciencia", nullable = false)
    private boolean exigeCiencia;

    @Column(name = "validade_inicio", nullable = false)
    private LocalDate validadeInicio;

    @Column(name = "validade_fim")
    private LocalDate validadeFim;

    @Column(nullable = false)
    private String status;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected Aviso() {
    }

    public Aviso(UUID organizacaoId, UUID unidadeOrigemId, String titulo, String corpo, String audiencia,
                 boolean exigeCiencia, LocalDate validadeInicio, LocalDate validadeFim) {
        this(organizacaoId, unidadeOrigemId, titulo, corpo, audiencia, null, null, exigeCiencia, validadeInicio, validadeFim);
    }

    public Aviso(UUID organizacaoId, UUID unidadeOrigemId, String titulo, String corpo, String audiencia,
                 UUID grupoId, String departamento, boolean exigeCiencia, LocalDate validadeInicio, LocalDate validadeFim) {
        if (titulo == null || titulo.isBlank() || corpo == null || corpo.isBlank()) {
            throw new IllegalArgumentException("título e corpo do aviso são obrigatórios");
        }
        this.id = UUID.randomUUID();
        this.organizacaoId = organizacaoId;
        this.unidadeOrigemId = unidadeOrigemId;
        this.titulo = titulo.trim();
        this.corpo = corpo;
        this.audiencia = audiencia;
        this.exigeCiencia = exigeCiencia;
        this.validadeInicio = validadeInicio;
        this.grupoId = grupoId;
        this.departamento = departamento;
        this.validadeFim = validadeFim;
        this.status = "PUBLICADO";
        this.criadoEm = Instant.now();
    }

    public boolean vigenteEm(LocalDate data) {
        return "PUBLICADO".equals(status) && !validadeInicio.isAfter(data)
                && (validadeFim == null || !validadeFim.isBefore(data));
    }

    public void revogar() {
        this.status = "REVOGADO";
    }

    public UUID getId() {
        return id;
    }

    public UUID getOrganizacaoId() {
        return organizacaoId;
    }

    public UUID getUnidadeOrigemId() {
        return unidadeOrigemId;
    }

    public String getTitulo() {
        return titulo;
    }

    public String getCorpo() {
        return corpo;
    }

    public UUID getGrupoId() {
        return grupoId;
    }

    public String getDepartamento() {
        return departamento;
    }

    public String getAudiencia() {
        return audiencia;
    }

    public boolean isExigeCiencia() {
        return exigeCiencia;
    }

    public LocalDate getValidadeInicio() {
        return validadeInicio;
    }

    public LocalDate getValidadeFim() {
        return validadeFim;
    }

    public String getStatus() {
        return status;
    }
}
