package org.koinonia.grupos.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.Instant;
import java.util.UUID;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;

/**
 * Escala publicável de um grupo. Transições de status: RASCUNHO -> PUBLICADA,
 * e cancelamento a partir de qualquer estado. Atribuições só mudam em RASCUNHO.
 * O campo versao sustenta o bloqueio otimista contra escritas concorrentes.
 */
@Entity
@Table(name = "escala")
public class Escala {

    public static final String RASCUNHO = "RASCUNHO";
    public static final String PUBLICADA = "PUBLICADA";
    public static final String CANCELADA = "CANCELADA";

    @Id
    private UUID id;

    @Column(name = "grupo_id", nullable = false)
    private UUID grupoId;

    @Column(nullable = false)
    private String titulo;

    @Column(name = "inicio_em", nullable = false)
    private Instant inicioEm;

    @Column(name = "fim_em")
    private Instant fimEm;

    @Column(nullable = false)
    private String status;

    @Version
    @Column(nullable = false)
    private long versao;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected Escala() {
    }

    public Escala(UUID grupoId, String titulo, Instant inicioEm, Instant fimEm) {
        if (titulo == null || titulo.isBlank()) {
            throw new IllegalArgumentException("título da escala é obrigatório");
        }
        if (inicioEm == null) {
            throw new IllegalArgumentException("início da escala é obrigatório");
        }
        this.id = UUID.randomUUID();
        this.grupoId = grupoId;
        this.titulo = titulo.trim();
        this.inicioEm = inicioEm;
        this.fimEm = fimEm;
        this.status = RASCUNHO;
        this.criadoEm = Instant.now();
    }

    public void publicar() {
        if (!RASCUNHO.equals(status)) {
            throw ErroDominio.de(CodigoErro.ESCALA_FORA_DE_RASCUNHO);
        }
        this.status = PUBLICADA;
    }

    public void exigirEditavel() {
        if (!RASCUNHO.equals(status)) {
            throw ErroDominio.de(CodigoErro.ESCALA_FORA_DE_RASCUNHO);
        }
    }

    public UUID getId() {
        return id;
    }

    public UUID getGrupoId() {
        return grupoId;
    }

    public String getTitulo() {
        return titulo;
    }

    public Instant getInicioEm() {
        return inicioEm;
    }

    public Instant getFimEm() {
        return fimEm;
    }

    public String getStatus() {
        return status;
    }

    public long getVersao() {
        return versao;
    }
}
