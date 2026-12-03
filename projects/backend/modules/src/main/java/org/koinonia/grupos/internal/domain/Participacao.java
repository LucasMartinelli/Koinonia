package org.koinonia.grupos.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Participação de pessoa em grupo, com função (PARTICIPANTE ou LIDER) e vigência.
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

    @Column(nullable = false)
    private String funcao;

    @Column(name = "inicio_vigencia", nullable = false)
    private LocalDate inicioVigencia;

    @Column(name = "fim_vigencia")
    private LocalDate fimVigencia;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected Participacao() {
    }

    public Participacao(UUID grupoId, UUID pessoaId, String funcao, LocalDate inicioVigencia) {
        this.id = UUID.randomUUID();
        this.grupoId = grupoId;
        this.pessoaId = pessoaId;
        this.funcao = funcao;
        this.inicioVigencia = inicioVigencia;
        this.criadoEm = Instant.now();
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

    public String getFuncao() {
        return funcao;
    }

    public LocalDate getInicioVigencia() {
        return inicioVigencia;
    }

    public LocalDate getFimVigencia() {
        return fimVigencia;
    }
}
