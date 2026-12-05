package org.koinonia.agenda.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;

/**
 * Evento publicado uma única vez e referenciado pelas unidades — nunca recopiado.
 * Por isso o cancelamento propaga sem nenhum trabalho de sincronização: todas as
 * visões leem a mesma linha. Recorrência simples é informativa no piloto.
 */
@Entity
@Table(name = "evento")
public class Evento {

    @Id
    private UUID id;

    @Column(name = "organizacao_id", nullable = false)
    private UUID organizacaoId;

    @Column(name = "unidade_origem_id", nullable = false)
    private UUID unidadeOrigemId;

    @Column(name = "grupo_id")
    private UUID grupoId;

    @Column(nullable = false)
    private String titulo;

    private String descricao;
    private String local;

    @Column(name = "inicio_em", nullable = false)
    private Instant inicioEm;

    @Column(name = "fim_em")
    private Instant fimEm;

    @Column(nullable = false)
    private String recorrencia;

    @Column(nullable = false)
    private String audiencia;

    @Column(nullable = false)
    private String status;

    @Column(name = "cancelado_em")
    private Instant canceladoEm;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected Evento() {
    }

    public Evento(UUID organizacaoId, UUID unidadeOrigemId, UUID grupoId, String titulo, String descricao,
                  String local, Instant inicioEm, Instant fimEm, String recorrencia, String audiencia) {
        if (titulo == null || titulo.isBlank()) {
            throw new IllegalArgumentException("título do evento é obrigatório");
        }
        if (inicioEm == null) {
            throw new IllegalArgumentException("início do evento é obrigatório");
        }
        this.id = UUID.randomUUID();
        this.organizacaoId = organizacaoId;
        this.unidadeOrigemId = unidadeOrigemId;
        this.grupoId = grupoId;
        this.titulo = titulo.trim();
        this.descricao = descricao;
        this.local = local;
        this.inicioEm = inicioEm;
        this.fimEm = fimEm;
        this.recorrencia = recorrencia == null ? "NENHUMA" : recorrencia;
        this.audiencia = audiencia;
        this.status = "PUBLICADO";
        this.criadoEm = Instant.now();
    }

    public void cancelar() {
        if ("CANCELADO".equals(status)) {
            throw ErroDominio.de(CodigoErro.EVENTO_JA_CANCELADO);
        }
        this.status = "CANCELADO";
        this.canceladoEm = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getOrganizacaoId() {
        return organizacaoId;
    }

    public UUID getUnidadeOrigemId() {
        return unidadeOrigemId;
    }

    public UUID getGrupoId() {
        return grupoId;
    }

    public String getTitulo() {
        return titulo;
    }

    public String getDescricao() {
        return descricao;
    }

    public String getLocal() {
        return local;
    }

    public Instant getInicioEm() {
        return inicioEm;
    }

    public Instant getFimEm() {
        return fimEm;
    }

    public String getRecorrencia() {
        return recorrencia;
    }

    public String getAudiencia() {
        return audiencia;
    }

    public String getStatus() {
        return status;
    }
}
