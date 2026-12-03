package org.koinonia.pessoas.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Guarda legal com vigência: quem responde pelo dependente (ex.: menor de idade).
 * Tipo é código ministerial (PAI, MAE, TUTOR...). Não confere acesso ao sistema.
 */
@Entity
@Table(name = "responsavel_legal")
public class ResponsavelLegal {

    @Id
    private UUID id;

    @Column(name = "dependente_id", nullable = false)
    private UUID dependenteId;

    @Column(name = "responsavel_id", nullable = false)
    private UUID responsavelId;

    @Column(nullable = false)
    private String tipo;

    @Column(name = "inicio_vigencia", nullable = false)
    private LocalDate inicioVigencia;

    @Column(name = "fim_vigencia")
    private LocalDate fimVigencia;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected ResponsavelLegal() {
    }

    public ResponsavelLegal(UUID dependenteId, UUID responsavelId, String tipo, LocalDate inicioVigencia) {
        this.id = UUID.randomUUID();
        this.dependenteId = dependenteId;
        this.responsavelId = responsavelId;
        this.tipo = tipo;
        this.inicioVigencia = inicioVigencia;
        this.criadoEm = Instant.now();
    }

    public boolean vigenteEm(LocalDate data) {
        return !inicioVigencia.isAfter(data) && (fimVigencia == null || !fimVigencia.isBefore(data));
    }

    public void encerrar(LocalDate fim) {
        this.fimVigencia = fim;
    }

    public UUID getId() {
        return id;
    }

    public UUID getDependenteId() {
        return dependenteId;
    }

    public UUID getResponsavelId() {
        return responsavelId;
    }

    public String getTipo() {
        return tipo;
    }

    public LocalDate getInicioVigencia() {
        return inicioVigencia;
    }

    public LocalDate getFimVigencia() {
        return fimVigencia;
    }
}
