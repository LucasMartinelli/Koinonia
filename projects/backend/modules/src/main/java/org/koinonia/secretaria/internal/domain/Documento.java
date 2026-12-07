package org.koinonia.secretaria.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Documento emitido — peça formal com numeração sequencial por tipo/unidade/ano.
 * Segunda via é documento novo vinculado ao de origem: o original nunca é
 * alterado, e a numeração compartilhada deixa explícito que é a mesma peça.
 */
@Entity
@Table(name = "documento")
public class Documento {

    @Id
    private UUID id;

    @Column(name = "organizacao_id", nullable = false)
    private UUID organizacaoId;

    @Column(nullable = false)
    private String tipo;

    @Column(nullable = false)
    private int numero;

    @Column(nullable = false)
    private int ano;

    @Column(name = "numero_formatado", nullable = false)
    private String numeroFormatado;

    @Column(name = "pessoa_id", nullable = false)
    private UUID pessoaId;

    @Column(name = "unidade_id", nullable = false)
    private UUID unidadeId;

    @Column(name = "solicitacao_id")
    private UUID solicitacaoId;

    @Column(name = "documento_origem_id")
    private UUID documentoOrigemId;

    @Column(nullable = false)
    private int via;

    @Column(nullable = false)
    private String status;

    private String referencia;

    @Column(name = "emitido_por", nullable = false)
    private UUID emitidoPor;

    @Column(name = "emitido_em", nullable = false)
    private Instant emitidoEm;

    @Column(name = "valido_ate")
    private LocalDate validoAte;

    protected Documento() {
    }

    public Documento(UUID organizacaoId, String tipo, int numero, int ano, String numeroFormatado, UUID pessoaId,
                     UUID unidadeId, UUID solicitacaoId, UUID documentoOrigemId, int via, String referencia,
                     UUID emitidoPor, LocalDate validoAte) {
        this.id = UUID.randomUUID();
        this.organizacaoId = organizacaoId;
        this.tipo = tipo;
        this.numero = numero;
        this.ano = ano;
        this.numeroFormatado = numeroFormatado;
        this.pessoaId = pessoaId;
        this.unidadeId = unidadeId;
        this.solicitacaoId = solicitacaoId;
        this.documentoOrigemId = documentoOrigemId;
        this.via = via;
        this.status = "EMITIDO";
        this.referencia = referencia;
        this.emitidoPor = emitidoPor;
        this.emitidoEm = Instant.now();
        this.validoAte = validoAte;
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

    public int getNumero() {
        return numero;
    }

    public int getAno() {
        return ano;
    }

    public String getNumeroFormatado() {
        return numeroFormatado;
    }

    public UUID getPessoaId() {
        return pessoaId;
    }

    public UUID getUnidadeId() {
        return unidadeId;
    }

    public UUID getSolicitacaoId() {
        return solicitacaoId;
    }

    public UUID getDocumentoOrigemId() {
        return documentoOrigemId;
    }

    public int getVia() {
        return via;
    }

    public String getStatus() {
        return status;
    }

    public String getReferencia() {
        return referencia;
    }

    public Instant getEmitidoEm() {
        return emitidoEm;
    }

    public LocalDate getValidoAte() {
        return validoAte;
    }
}
