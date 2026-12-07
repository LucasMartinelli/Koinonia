package org.koinonia.tesouraria.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;

/**
 * Lançamento financeiro de uma unidade. Dinheiro em centavos — ponto flutuante
 * jamais representa valor monetário. Ciclo de vida de conciliação:
 * PENDENTE → CONCILIADO; ESTORNADO é terminal e exige motivo. Lançamentos de
 * movimento interno (repasses entre unidades da mesma organização) nascem
 * pareados e nunca contam como receita/despesa na consolidação hierárquica.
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

    @Column(name = "conta_financeira")
    private String contaFinanceira;

    @Column(nullable = false)
    private String status;

    @Column(name = "movimento_interno", nullable = false)
    private boolean movimentoInterno;

    @Column(name = "lancamento_par_id")
    private UUID lancamentoParId;

    @Column(name = "conciliado_em")
    private Instant conciliadoEm;

    @Column(name = "conciliado_por")
    private UUID conciliadoPor;

    @Column(name = "estornado_em")
    private Instant estornadoEm;

    @Column(name = "estornado_por")
    private UUID estornadoPor;

    @Column(name = "motivo_estorno")
    private String motivoEstorno;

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
        this.status = "PENDENTE";
        this.registradoPor = registradoPor;
        this.criadoEm = Instant.now();
    }

    /** Repasse interno nasce pareado e marcado — consolidação nunca o trata como receita. */
    public void marcarComoMovimentoInterno(UUID parId) {
        this.movimentoInterno = true;
        this.lancamentoParId = parId;
    }

    public boolean pendente() {
        return "PENDENTE".equals(status);
    }

    public boolean estornado() {
        return "ESTORNADO".equals(status);
    }

    public void conciliar(UUID contaId) {
        if (estornado()) {
            throw ErroDominio.de(CodigoErro.LANCAMENTO_ESTORNADO, "estornado não concilia")
                    .comDetalhe("statusAtual", status);
        }
        this.status = "CONCILIADO";
        this.conciliadoEm = Instant.now();
        this.conciliadoPor = contaId;
    }

    public void desconciliar() {
        if (!"CONCILIADO".equals(status)) {
            throw ErroDominio.de(CodigoErro.LANCAMENTO_NAO_CONCILIADO, "status atual: " + status)
                    .comDetalhe("statusAtual", status);
        }
        this.status = "PENDENTE";
        this.conciliadoEm = null;
        this.conciliadoPor = null;
    }

    /**
     * Edição cadastral do lançamento. Mudança em valor, categoria ou data reinicia
     * a conciliação — o que foi conferido no extrato não vale para outro valor.
     */
    public void editar(String tipo, String categoria, long valorCentavos, LocalDate data,
                       String descricao, String comprovanteChave, String contaFinanceira) {
        if (estornado()) {
            throw ErroDominio.de(CodigoErro.LANCAMENTO_ESTORNADO, "estornado é terminal")
                    .comDetalhe("statusAtual", status);
        }
        boolean mudaConciliacao = this.valorCentavos != valorCentavos
                || !this.categoria.equals(categoria)
                || !this.dataLancamento.equals(data);
        if (mudaConciliacao && "CONCILIADO".equals(status)) {
            this.status = "PENDENTE";
            this.conciliadoEm = null;
            this.conciliadoPor = null;
        }
        this.tipo = tipo;
        this.categoria = categoria;
        this.valorCentavos = valorCentavos;
        this.dataLancamento = data;
        this.descricao = descricao;
        this.comprovanteChave = comprovanteChave;
        this.contaFinanceira = contaFinanceira;
    }

    /** Estorno exige motivo — é ato corretivo auditável, nunca correção silenciosa. */
    public void estornar(UUID contaId, String motivo) {
        if (estornado()) {
            throw ErroDominio.de(CodigoErro.LANCAMENTO_ESTORNADO, "já estornado")
                    .comDetalhe("statusAtual", status);
        }
        if (motivo == null || motivo.isBlank()) {
            throw ErroDominio.validacao("motivo", "motivo do estorno é obrigatório");
        }
        this.status = "ESTORNADO";
        this.estornadoEm = Instant.now();
        this.estornadoPor = contaId;
        this.motivoEstorno = motivo.trim();
        this.conciliadoEm = null;
        this.conciliadoPor = null;
    }

    public UUID getId() {
        return id;
    }

    public UUID getOrganizacaoId() {
        return organizacaoId;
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

    public String getContaFinanceira() {
        return contaFinanceira;
    }

    public String getStatus() {
        return status;
    }

    public boolean isMovimentoInterno() {
        return movimentoInterno;
    }

    public UUID getLancamentoParId() {
        return lancamentoParId;
    }

    public Instant getConciliadoEm() {
        return conciliadoEm;
    }

    public Instant getEstornadoEm() {
        return estornadoEm;
    }

    public String getMotivoEstorno() {
        return motivoEstorno;
    }

    public void definirContaFinanceira(String contaFinanceira) {
        this.contaFinanceira = contaFinanceira;
    }
}
