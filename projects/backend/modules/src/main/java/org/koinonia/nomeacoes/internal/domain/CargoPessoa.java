package org.koinonia.nomeacoes.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Cargo eclesiástico da pessoa com vigência — membro, auxiliar, presbítero,
 * evangelista, pastor. Fato da vida ministerial registrado pela secretaria;
 * não é nomeação organizacional nem papel de software. O código do cargo vem
 * da configuração ministerial, nunca fixo no núcleo.
 */
@Entity
@Table(name = "cargo_pessoa")
public class CargoPessoa {

    @Id
    private UUID id;

    @Column(name = "pessoa_id", nullable = false)
    private UUID pessoaId;

    @Column(name = "unidade_id", nullable = false)
    private UUID unidadeId;

    @Column(nullable = false)
    private String cargo;

    @Column(name = "inicio_vigencia", nullable = false)
    private LocalDate inicioVigencia;

    @Column(name = "fim_vigencia")
    private LocalDate fimVigencia;

    @Column
    private String autoridade;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected CargoPessoa() {
    }

    public CargoPessoa(UUID pessoaId, UUID unidadeId, String cargo, LocalDate inicioVigencia, String autoridade) {
        this.id = UUID.randomUUID();
        this.pessoaId = pessoaId;
        this.unidadeId = unidadeId;
        this.cargo = cargo;
        this.inicioVigencia = inicioVigencia;
        this.autoridade = autoridade;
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

    public UUID getPessoaId() {
        return pessoaId;
    }

    public UUID getUnidadeId() {
        return unidadeId;
    }

    public String getCargo() {
        return cargo;
    }

    public LocalDate getInicioVigencia() {
        return inicioVigencia;
    }

    public LocalDate getFimVigencia() {
        return fimVigencia;
    }

    public String getAutoridade() {
        return autoridade;
    }
}
