package org.koinonia.nomeacoes.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Nomeação organizacional tipada, com vigência e autoridade. Separada de
 * participação (vínculo com coletivo) e de concessão (papel de software):
 * instituir liderança é ato de autoridade competente — pastoral para líderes e
 * regentes, superintendência para professorado de EBD.
 */
@Entity
@Table(name = "nomeacao")
public class Nomeacao {

    public static final String LIDER_COLETIVO = "LIDER_COLETIVO";
    public static final String REGENTE_COLETIVO = "REGENTE_COLETIVO";
    public static final String PROFESSOR_EBD = "PROFESSOR_EBD";
    public static final String SUPERINTENDENTE_EBD = "SUPERINTENDENTE_EBD";
    public static final String COORDENADOR_DEPARTAMENTO = "COORDENADOR_DEPARTAMENTO";
    public static final String SECRETARIA_LOCAL = "SECRETARIA_LOCAL";
    public static final String TESOUREIRO_LOCAL = "TESOUREIRO_LOCAL";
    public static final String OUTRA = "OUTRA";

    /** Coletivos têm de 1 a 3 pessoas por função — liderança plural, nunca unipessoal nem dilatada. */
    public static final int MAXIMO_POR_FUNCAO = 3;

    @Id
    private UUID id;

    @Column(name = "pessoa_id", nullable = false)
    private UUID pessoaId;

    @Column(name = "unidade_id", nullable = false)
    private UUID unidadeId;

    @Column(nullable = false)
    private String tipo;

    @Column
    private String departamento;

    @Column(name = "grupo_id")
    private UUID grupoId;

    @Column(name = "funcao_exibicao", nullable = false)
    private String funcaoExibicao;

    @Column(name = "inicio_vigencia", nullable = false)
    private LocalDate inicioVigencia;

    @Column(name = "fim_vigencia")
    private LocalDate fimVigencia;

    @Column
    private String autoridade;

    @Column(nullable = false)
    private boolean interina;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected Nomeacao() {
    }

    public Nomeacao(UUID pessoaId, UUID unidadeId, String tipo, String departamento, UUID grupoId,
                    String funcaoExibicao, LocalDate inicioVigencia, String autoridade, boolean interina) {
        this.id = UUID.randomUUID();
        this.pessoaId = pessoaId;
        this.unidadeId = unidadeId;
        this.tipo = tipo;
        this.departamento = departamento;
        this.grupoId = grupoId;
        this.funcaoExibicao = funcaoExibicao;
        this.inicioVigencia = inicioVigencia;
        this.autoridade = autoridade;
        this.interina = interina;
        this.criadoEm = Instant.now();
    }

    public boolean vigenteEm(LocalDate data) {
        return !inicioVigencia.isAfter(data) && (fimVigencia == null || !fimVigencia.isBefore(data));
    }

    public void encerrar(LocalDate fim) {
        if (fim.isBefore(inicioVigencia)) {
            throw new IllegalArgumentException("fim de vigência anterior ao início");
        }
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

    public String getTipo() {
        return tipo;
    }

    public String getDepartamento() {
        return departamento;
    }

    public UUID getGrupoId() {
        return grupoId;
    }

    public String getFuncaoExibicao() {
        return funcaoExibicao;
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

    public boolean isInterina() {
        return interina;
    }
}
