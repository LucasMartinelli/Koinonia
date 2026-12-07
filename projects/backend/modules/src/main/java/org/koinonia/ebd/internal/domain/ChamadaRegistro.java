package org.koinonia.ebd.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/**
 * Registro individual da chamada: matriculado presente/ausente ou visitante
 * avulso. Visitante avulso não vira cadastro — é presença de cuidado, não
 * ingresso no rol.
 */
@Entity
@Table(name = "chamada_registro")
public class ChamadaRegistro {

    @Id
    private UUID id;

    @Column(name = "chamada_id", nullable = false)
    private UUID chamadaId;

    @Column(name = "pessoa_id")
    private UUID pessoaId;

    @Column(name = "nome_visitante")
    private String nomeVisitante;

    @Column(nullable = false)
    private boolean presente;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected ChamadaRegistro() {
    }

    public ChamadaRegistro(UUID chamadaId, UUID pessoaId, String nomeVisitante, boolean presente) {
        if ((pessoaId == null) == (nomeVisitante == null || nomeVisitante.isBlank())) {
            throw new IllegalArgumentException("registro é nominal ou visitante avulso — nunca os dois, nunca nenhum");
        }
        this.id = UUID.randomUUID();
        this.chamadaId = chamadaId;
        this.pessoaId = pessoaId;
        this.nomeVisitante = nomeVisitante;
        this.presente = presente;
        this.criadoEm = Instant.now();
    }

    public UUID getChamadaId() {
        return chamadaId;
    }

    public UUID getPessoaId() {
        return pessoaId;
    }

    public String getNomeVisitante() {
        return nomeVisitante;
    }

    public boolean isPresente() {
        return presente;
    }
}
