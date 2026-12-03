package org.koinonia.estrutura.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Relação entre unidades com vigência: subordinação e outros tipos previstos na
 * configuração ministerial. Consultas de hierarquia consideram apenas vigentes.
 */
@Entity
@Table(name = "relacao_unidade")
public class RelacaoUnidade {

    @Id
    private UUID id;

    @Column(name = "organizacao_id", nullable = false)
    private UUID organizacaoId;

    @Column(name = "origem_id", nullable = false)
    private UUID unidadeOrigemId;

    @Column(name = "destino_id", nullable = false)
    private UUID unidadeDestinoId;

    @Column(nullable = false)
    private String tipo;

    @Column(name = "inicio_vigencia", nullable = false)
    private LocalDate inicioVigencia;

    @Column(name = "fim_vigencia")
    private LocalDate fimVigencia;

    protected RelacaoUnidade() {
    }

    public RelacaoUnidade(UUID organizacaoId, UUID unidadeOrigemId, UUID unidadeDestinoId, String tipo,
                          LocalDate inicioVigencia) {
        this.id = UUID.randomUUID();
        this.organizacaoId = organizacaoId;
        this.unidadeOrigemId = unidadeOrigemId;
        this.unidadeDestinoId = unidadeDestinoId;
        this.tipo = tipo;
        this.inicioVigencia = inicioVigencia;
    }

    public boolean vigenteEm(LocalDate data) {
        return !inicioVigencia.isAfter(data) && (fimVigencia == null || !fimVigencia.isBefore(data));
    }

    public UUID getId() {
        return id;
    }

    public UUID getUnidadeOrigemId() {
        return unidadeOrigemId;
    }

    public UUID getUnidadeDestinoId() {
        return unidadeDestinoId;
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
