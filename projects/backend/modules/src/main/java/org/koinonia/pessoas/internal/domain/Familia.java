package org.koinonia.pessoas.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/**
 * Agrupamento familiar. Nunca implica permissão de acesso: conta de acesso e
 * concessões são individuais, e a família existe para cuidado pastoral e
 * operação administrativa (ex.: responsáveis por menores).
 */
@Entity
@Table(name = "familia")
public class Familia {

    @Id
    private UUID id;

    @Column(name = "organizacao_id", nullable = false)
    private UUID organizacaoId;

    @Column(nullable = false)
    private String nome;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected Familia() {
    }

    public Familia(UUID organizacaoId, String nome) {
        if (nome == null || nome.isBlank()) {
            throw new IllegalArgumentException("nome da família é obrigatório");
        }
        this.id = UUID.randomUUID();
        this.organizacaoId = organizacaoId;
        this.nome = nome.trim();
        this.criadoEm = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getOrganizacaoId() {
        return organizacaoId;
    }

    public String getNome() {
        return nome;
    }
}
