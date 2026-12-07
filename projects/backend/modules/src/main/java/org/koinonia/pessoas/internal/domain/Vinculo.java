package org.koinonia.pessoas.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Vínculo eclesiástico da pessoa com uma unidade: categoria (código ministerial,
 * ex.: membro, congregado, visitante), situação e vigência. Histórico não é apagado.
 */
@Entity
@Table(name = "vinculo")
public class Vinculo {

    @Id
    private UUID id;

    @Column(name = "pessoa_id", nullable = false)
    private UUID pessoaId;

    @Column(name = "unidade_id", nullable = false)
    private UUID unidadeId;

    @Column(nullable = false)
    private String categoria;

    @Column(name = "forma_admissao")
    private String formaAdmissao;

    @Column(name = "data_admissao")
    private java.time.LocalDate dataAdmissao;

    @Column(nullable = false)
    private String situacao;

    @Column(name = "inicio_vigencia", nullable = false)
    private LocalDate inicioVigencia;

    @Column(name = "fim_vigencia")
    private LocalDate fimVigencia;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected Vinculo() {
    }

    public Vinculo(UUID pessoaId, UUID unidadeId, String categoria, LocalDate inicioVigencia) {
        this.id = UUID.randomUUID();
        this.pessoaId = pessoaId;
        this.unidadeId = unidadeId;
        this.categoria = categoria;
        this.situacao = "ATIVO";
        this.inicioVigencia = inicioVigencia;
        this.criadoEm = Instant.now();
    }

    public void encerrar(LocalDate fim) {
        this.situacao = "ENCERRADO";
        this.fimVigencia = fim;
    }

    public boolean vigenteEm(LocalDate data) {
        return "ATIVO".equals(situacao) && !inicioVigencia.isAfter(data)
                && (fimVigencia == null || !fimVigencia.isBefore(data));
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

    public String getCategoria() {
        return categoria;
    }

    public String getFormaAdmissao() {
        return formaAdmissao;
    }

    public void definirAdmissao(String formaAdmissao, java.time.LocalDate dataAdmissao) {
        this.formaAdmissao = formaAdmissao;
        this.dataAdmissao = dataAdmissao;
    }


    public String getSituacao() {
        return situacao;
    }

    public LocalDate getInicioVigencia() {
        return inicioVigencia;
    }

    public LocalDate getFimVigencia() {
        return fimVigencia;
    }
}
