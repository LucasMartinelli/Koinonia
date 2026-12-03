package org.koinonia.identidade.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import org.koinonia.identidade.api.Papel;

@Entity
@Table(name = "concessao")
public class Concessao {

    @Id
    private UUID id;

    @Column(name = "conta_id", nullable = false)
    private UUID contaId;

    @Column(name = "unidade_id", nullable = false)
    private UUID unidadeId;

    @Column
    private String departamento;

    @Column(nullable = false)
    private String papel;

    @Column(name = "inicio_vigencia", nullable = false)
    private LocalDate inicioVigencia;

    @Column(name = "fim_vigencia")
    private LocalDate fimVigencia;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected Concessao() {
    }

    public Concessao(UUID contaId, UUID unidadeId, String departamento, Papel papel,
                     LocalDate inicioVigencia, LocalDate fimVigencia) {
        this.id = UUID.randomUUID();
        this.contaId = contaId;
        this.unidadeId = unidadeId;
        this.departamento = departamento;
        this.papel = papel.name();
        this.inicioVigencia = inicioVigencia;
        this.fimVigencia = fimVigencia;
        this.criadoEm = Instant.now();
    }

    public boolean vigenteEm(LocalDate data) {
        boolean comecou = !data.isBefore(inicioVigencia);
        boolean naoTerminou = fimVigencia == null || !data.isAfter(fimVigencia);
        return comecou && naoTerminou;
    }

    public UUID getId() {
        return id;
    }

    public UUID getContaId() {
        return contaId;
    }

    public UUID getUnidadeId() {
        return unidadeId;
    }

    public String getDepartamento() {
        return departamento;
    }

    public Papel getPapel() {
        return Papel.valueOf(papel);
    }

    public LocalDate getInicioVigencia() {
        return inicioVigencia;
    }

    public LocalDate getFimVigencia() {
        return fimVigencia;
    }
}
