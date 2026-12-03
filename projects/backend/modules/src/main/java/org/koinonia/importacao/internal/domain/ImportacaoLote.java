package org.koinonia.importacao.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import org.koinonia.nucleocomum.api.erros.ErroDominio;

/**
 * Lote de importação com máquina de estados explícita:
 * ENVIADO -> ANALISADO -> APROVADO -> EXECUTADO -> REVERTIDO (ou FALHOU).
 * Contadores denormalizados alimentam a prévia e a revisão do operador.
 */
@Entity
@Table(name = "importacao_lote")
public class ImportacaoLote {

    @Id
    private UUID id;

    @Column(name = "unidade_id", nullable = false)
    private UUID unidadeId;

    @Column(name = "storage_key", nullable = false)
    private String storageKey;

    @Column(name = "nome_arquivo", nullable = false)
    private String nomeArquivo;

    @Column(name = "categoria_vinculo", nullable = false)
    private String categoriaVinculo;

    @Column(nullable = false)
    private String status;

    @Column(name = "total_linhas", nullable = false)
    private int totalLinhas;

    @Column(name = "linhas_validas", nullable = false)
    private int linhasValidas;

    @Column(name = "linhas_invalidas", nullable = false)
    private int linhasInvalidas;

    @Column(name = "linhas_duplicadas", nullable = false)
    private int linhasDuplicadas;

    @Column(name = "linhas_importadas", nullable = false)
    private int linhasImportadas;

    @Column(name = "criado_por_conta_id", nullable = false)
    private UUID criadoPorContaId;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    @Column(name = "analisado_em")
    private Instant analisadoEm;

    @Column(name = "aprovado_em")
    private Instant aprovadoEm;

    @Column(name = "executado_em")
    private Instant executadoEm;

    @Column(name = "revertido_em")
    private Instant revertidoEm;

    protected ImportacaoLote() {
    }

    public ImportacaoLote(UUID unidadeId, String storageKey, String nomeArquivo, String categoriaVinculo,
                          UUID criadoPorContaId) {
        this.id = UUID.randomUUID();
        this.unidadeId = unidadeId;
        this.storageKey = storageKey;
        this.nomeArquivo = nomeArquivo;
        this.categoriaVinculo = categoriaVinculo;
        this.criadoPorContaId = criadoPorContaId;
        this.status = "ENVIADO";
        this.criadoEm = Instant.now();
    }

    public void marcarAnalisado(int total, int validas, int invalidas, int duplicadas) {
        if (!"ENVIADO".equals(status)) {
            throw ErroDominio.conflito("O lote não está aguardando análise");
        }
        this.totalLinhas = total;
        this.linhasValidas = validas;
        this.linhasInvalidas = invalidas;
        this.linhasDuplicadas = duplicadas;
        this.status = "ANALISADO";
        this.analisadoEm = Instant.now();
    }

    public void aprovar() {
        if (!"ANALISADO".equals(status)) {
            throw ErroDominio.conflito("Somente lotes analisados podem ser aprovados");
        }
        this.status = "APROVADO";
        this.aprovadoEm = Instant.now();
    }

    public void marcarExecutado(int importadas) {
        if (!"APROVADO".equals(status)) {
            throw ErroDominio.conflito("Somente lotes aprovados podem ser executados");
        }
        this.linhasImportadas = importadas;
        this.status = "EXECUTADO";
        this.executadoEm = Instant.now();
    }

    public void marcarRevertido() {
        if (!"EXECUTADO".equals(status)) {
            throw ErroDominio.conflito("Somente lotes executados podem ser revertidos");
        }
        this.status = "REVERTIDO";
        this.revertidoEm = Instant.now();
    }

    public void marcarFalhou() {
        this.status = "FALHOU";
    }

    public UUID getId() {
        return id;
    }

    public UUID getUnidadeId() {
        return unidadeId;
    }

    public String getStorageKey() {
        return storageKey;
    }

    public String getNomeArquivo() {
        return nomeArquivo;
    }

    public String getCategoriaVinculo() {
        return categoriaVinculo;
    }

    public String getStatus() {
        return status;
    }

    public int getTotalLinhas() {
        return totalLinhas;
    }

    public int getLinhasValidas() {
        return linhasValidas;
    }

    public int getLinhasInvalidas() {
        return linhasInvalidas;
    }

    public int getLinhasDuplicadas() {
        return linhasDuplicadas;
    }

    public int getLinhasImportadas() {
        return linhasImportadas;
    }

    public UUID getCriadoPorContaId() {
        return criadoPorContaId;
    }

    public java.time.Instant getExecutadoEm() {
        return executadoEm;
    }
}
