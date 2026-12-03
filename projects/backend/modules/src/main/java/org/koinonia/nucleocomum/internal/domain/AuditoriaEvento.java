package org.koinonia.nucleocomum.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "auditoria_evento")
public class AuditoriaEvento {

    @Id
    private UUID id;

    @Column(name = "organizacao_id")
    private UUID organizacaoId;

    @Column(name = "ator_conta_id")
    private UUID atorContaId;

    @Column(name = "unidade_id")
    private UUID unidadeId;

    @Column(nullable = false)
    private String acao;

    @Column(name = "referencia_tipo", nullable = false)
    private String referenciaTipo;

    @Column(name = "referencia_id", nullable = false)
    private String referenciaId;

    @Column(nullable = false)
    private String resultado;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected AuditoriaEvento() {
    }

    public AuditoriaEvento(UUID organizacaoId, UUID atorContaId, UUID unidadeId, String acao,
                           String referenciaTipo, String referenciaId, String resultado) {
        this.id = UUID.randomUUID();
        this.organizacaoId = organizacaoId;
        this.atorContaId = atorContaId;
        this.unidadeId = unidadeId;
        this.acao = acao;
        this.referenciaTipo = referenciaTipo;
        this.referenciaId = referenciaId;
        this.resultado = resultado;
        this.criadoEm = Instant.now();
    }
}
