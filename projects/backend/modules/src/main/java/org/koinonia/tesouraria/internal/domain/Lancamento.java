package org.koinonia.tesouraria.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Lançamento financeiro de uma unidade. Dinheiro em centavos — ponto flutuante
 * jamais representa valor monetário. Imutável após a prestação do mês: a trava
 * é garantida pelo application service antes de qualquer escrita.
 */
@Entity
@Table(name = "lancamento_financeiro")
public class Lancamento {

    @Id
    private UUID id;

    @Column(name = "organizacao_id", nullable = false)
    private UUID organizacaoId;

    @Column(name = "unidade_id", nullable = false)
    private UUID unidadeId;

    @Column(nullable = false)
    private String tipo;

    @Column(nullable = false)
    private String categoria;

    @Column(name = "valor_centavos", nullable = false)
    private long valorCentavos;

    @Column(name = "data_lancamento", nullable = false)
    private LocalDate dataLancamento;

    private String descricao;

    @Column(name = "comprovante_chave")
    private String comprovanteChave;

    @Column(name = "registrado_por", nullable = false)
    private UUID registradoPor;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected Lancamento() {
    }

    public Lancamento(UUID organizacaoId, UUID unidadeId, String tipo, String categoria, long valorCentavos,
                      LocalDate dataLancamento, String descricao, String comprovanteChave, UUID registradoPor) {
        if (valorCentavos <= 0) {
            throw new IllegalArgumentException("valor deve ser positivo");
        }
        if (dataLancamento == null) {
            throw new IllegalArgumentException("data do lançamento é obrigatória");
        }
        this.id = UUID.randomUUID();
        this.organizacaoId = organizacaoId;
        this.unidadeId = unidadeId;
        this.tipo = tipo;
        this.categoria = categoria;
        this.valorCentavos = valorCentavos;
        this.dataLancamento = dataLancamento;
        this.descricao = descricao;
        this.comprovanteChave = comprovanteChave;
        this.registradoPor = registradoPor;
        this.criadoEm = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getUnidadeId() {
        return unidadeId;
    }

    public String getTipo() {
        return tipo;
    }

    public String getCategoria() {
        return categoria;
    }

    public long getValorCentavos() {
        return valorCentavos;
    }

    public LocalDate getDataLancamento() {
        return dataLancamento;
    }

    public String getDescricao() {
        return descricao;
    }

    public String getComprovanteChave() {
        return comprovanteChave;
    }
}
