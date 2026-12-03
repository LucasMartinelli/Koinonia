package org.koinonia.importacao.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/**
 * Linha de um lote: dados brutos em JSON, chave de origem estável, erros por campo
 * e destino final. A chave de origem sustenta reprocessamento sem duplicação.
 */
@Entity
@Table(name = "importacao_linha")
public class ImportacaoLinha {

    @Id
    private UUID id;

    @Column(name = "lote_id", nullable = false)
    private UUID loteId;

    @Column(name = "numero_linha", nullable = false)
    private int numeroLinha;

    @Column(name = "chave_origem", nullable = false)
    private String chaveOrigem;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false, columnDefinition = "jsonb")
    private String dados;

    @Column(nullable = false)
    private String status;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private String erros;

    @Column(name = "pessoa_id")
    private UUID pessoaId;

    protected ImportacaoLinha() {
    }

    public ImportacaoLinha(UUID loteId, int numeroLinha, String chaveOrigem, String dadosJson) {
        this.id = UUID.randomUUID();
        this.loteId = loteId;
        this.numeroLinha = numeroLinha;
        this.chaveOrigem = chaveOrigem;
        this.dados = dadosJson;
        this.status = "VALIDA";
    }

    public void marcarInvalida(String errosJson) {
        this.status = "INVALIDA";
        this.erros = errosJson;
    }

    public void marcarDuplicadoCandidato(String detalheJson) {
        this.status = "DUPLICADO_CANDIDATO";
        this.erros = detalheJson;
    }

    public void marcarImportada(UUID pessoaId) {
        this.status = "IMPORTADA";
        this.pessoaId = pessoaId;
    }

    public void marcarExistente(UUID pessoaId) {
        this.status = "EXISTENTE";
        this.pessoaId = pessoaId;
    }

    public void marcarRevertida() {
        this.status = "REVERTIDA";
    }

    public void marcarPreservada() {
        this.status = "PRESERVADA";
    }

    public UUID getId() {
        return id;
    }

    public UUID getLoteId() {
        return loteId;
    }

    public int getNumeroLinha() {
        return numeroLinha;
    }

    public String getChaveOrigem() {
        return chaveOrigem;
    }

    public String getDados() {
        return dados;
    }

    public String getStatus() {
        return status;
    }

    public String getErros() {
        return erros;
    }

    public UUID getPessoaId() {
        return pessoaId;
    }
}
