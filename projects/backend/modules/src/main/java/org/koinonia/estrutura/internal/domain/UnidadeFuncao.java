package org.koinonia.estrutura.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Função territorial de uma unidade, com vigência. Toda unidade operacional é
 * antes de tudo uma igreja local; a função é a camada adicional — a Sede Setorial
 * é a igreja local que também coordena um setor, a Sede do Ministério a que
 * também coordena o ministério. Função não é tipo de unidade nem papel de software.
 */
@Entity
@Table(name = "unidade_funcao")
public class UnidadeFuncao {

    public static final String SEDE_MINISTERIO = "SEDE_MINISTERIO";
    public static final String SEDE_SETORIAL = "SEDE_SETORIAL";
    public static final String ADMINISTRACAO_PRINCIPAL = "ADMINISTRACAO_PRINCIPAL";

    @Id
    private UUID id;

    @Column(name = "unidade_id", nullable = false)
    private UUID unidadeId;

    @Column(nullable = false)
    private String funcao;

    @Column(name = "inicio_vigencia", nullable = false)
    private LocalDate inicioVigencia;

    @Column(name = "fim_vigencia")
    private LocalDate fimVigencia;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected UnidadeFuncao() {
    }

    public UnidadeFuncao(UUID unidadeId, String funcao, LocalDate inicioVigencia) {
        this.id = UUID.randomUUID();
        this.unidadeId = unidadeId;
        this.funcao = funcao;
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

    public UUID getUnidadeId() {
        return unidadeId;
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
