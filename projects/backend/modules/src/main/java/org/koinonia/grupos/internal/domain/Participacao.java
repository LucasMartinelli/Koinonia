package org.koinonia.grupos.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Vínculo de participação de pessoa em coletivo, com vigência. Participação é
 * apenas vínculo — liderança, regência e professorado são nomeações tipadas no
 * módulo de nomeações, nunca atributo da participação. A mesma entidade serve
 * matrícula de sala de EBD: as populações são independentes por coletivo.
 */
@Entity
@Table(name = "participacao")
public class Participacao {

    @Id
    private UUID id;

    @Column(name = "grupo_id", nullable = false)
    private UUID grupoId;

    @Column(name = "pessoa_id", nullable = false)
    private UUID pessoaId;

    @Column(name = "inicio_vigencia", nullable = false)
    private LocalDate inicioVigencia;

    @Column(name = "fim_vigencia")
    private LocalDate fimVigencia;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected Participacao() {
    }

    public Participacao(UUID grupoId, UUID pessoaId, LocalDate inicioVigencia) {
        this.id = UUID.randomUUID();
        this.grupoId = grupoId;
        this.pessoaId = pessoaId;
        this.inicioVigencia = inicioVigencia;
        this.criadoEm = Instant.now();
    }

    public void encerrar(LocalDate fim) {
        if (fim.isBefore(inicioVigencia)) {
            throw new IllegalArgumentException("fim de vigência anterior ao início");
        }
        this.fimVigencia = fim;
    }

    /**
     * Reativação reaproveita o vínculo encerrado: novo início, fim limpo — a
     * pessoa que retorna ao coletivo não vira cadastro duplicado nem perde a
     * identidade do vínculo anterior.
     */
    public void reabrir(LocalDate novoInicio) {
        if (fimVigencia == null) {
            throw new IllegalStateException("somente vínculo encerrado pode ser reaberto");
        }
        if (novoInicio.isBefore(fimVigencia)) {
            throw new IllegalArgumentException("reabertura não pode ser anterior ao encerramento");
        }
        this.inicioVigencia = novoInicio;
        this.fimVigencia = null;
    }

    public boolean vigenteEm(LocalDate data) {
        return !inicioVigencia.isAfter(data) && (fimVigencia == null || !fimVigencia.isBefore(data));
    }

    public UUID getId() {
        return id;
    }

    public UUID getGrupoId() {
        return grupoId;
    }

    public UUID getPessoaId() {
        return pessoaId;
    }

    public LocalDate getInicioVigencia() {
        return inicioVigencia;
    }

    public LocalDate getFimVigencia() {
        return fimVigencia;
    }
}
