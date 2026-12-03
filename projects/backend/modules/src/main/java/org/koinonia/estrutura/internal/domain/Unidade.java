package org.koinonia.estrutura.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/**
 * Unidade institucional. O tipo é código da configuração ministerial (sede,
 * congregação, ponto de pregação, ministério...) — nunca fixo no núcleo. Sem campos
 * de identidade visual: tema vive no pacote ministerial, não no cadastro.
 */
@Entity
@Table(name = "unidade")
public class Unidade {

    @Id
    private UUID id;

    @Column(name = "organizacao_id", nullable = false)
    private UUID organizacaoId;

    @Column(nullable = false)
    private String tipo;

    @Column(nullable = false)
    private String nome;

    private String bairro;
    private String cidade;
    private String uf;

    @Column(nullable = false)
    private String situacao;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected Unidade() {
    }

    public Unidade(UUID organizacaoId, String tipo, String nome, String bairro, String cidade, String uf) {
        this.id = UUID.randomUUID();
        this.organizacaoId = organizacaoId;
        this.tipo = tipo;
        this.nome = nome;
        this.bairro = bairro;
        this.cidade = cidade;
        this.uf = uf;
        this.situacao = "ATIVA";
        this.criadoEm = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getOrganizacaoId() {
        return organizacaoId;
    }

    public String getTipo() {
        return tipo;
    }

    public String getNome() {
        return nome;
    }

    public String getBairro() {
        return bairro;
    }

    public String getCidade() {
        return cidade;
    }

    public String getUf() {
        return uf;
    }

    public String getSituacao() {
        return situacao;
    }
}
