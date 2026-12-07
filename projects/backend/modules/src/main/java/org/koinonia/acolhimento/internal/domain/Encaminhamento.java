package org.koinonia.acolhimento.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;

/**
 * Encaminhamento da pessoa acolhida a um coletivo ou departamento. O coletivo
 * aceita, devolve com parecer ou integra — ciclo de cuidado rastreado.
 */
@Entity
@Table(name = "encaminhamento_acolhimento")
public class Encaminhamento {

    @Id
    private UUID id;

    @Column(name = "pessoa_acolhida_id", nullable = false)
    private UUID pessoaAcolhidaId;

    @Column(name = "grupo_id")
    private UUID grupoId;

    private String departamento;

    @Column(nullable = false)
    private String status;

    private String parecer;

    @Column(name = "criado_por", nullable = false)
    private UUID criadoPor;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    @Column(name = "respondido_em")
    private Instant respondidoEm;

    protected Encaminhamento() {
    }

    public Encaminhamento(UUID pessoaAcolhidaId, UUID grupoId, String departamento, UUID criadoPor) {
        this.id = UUID.randomUUID();
        this.pessoaAcolhidaId = pessoaAcolhidaId;
        this.grupoId = grupoId;
        this.departamento = departamento;
        this.status = "PENDENTE";
        this.criadoPor = criadoPor;
        this.criadoEm = Instant.now();
    }

    public void responder(String novoStatus, String parecer) {
        if (!"PENDENTE".equals(status)) {
            throw ErroDominio.de(CodigoErro.ENCAMINHAMENTO_FORA_DO_FLUXO, "status: " + status)
                    .comDetalhe("statusAtual", status);
        }
        this.status = novoStatus;
        this.parecer = parecer;
        this.respondidoEm = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getPessoaAcolhidaId() {
        return pessoaAcolhidaId;
    }

    public UUID getGrupoId() {
        return grupoId;
    }

    public String getDepartamento() {
        return departamento;
    }

    public String getStatus() {
        return status;
    }

    public String getParecer() {
        return parecer;
    }
}
