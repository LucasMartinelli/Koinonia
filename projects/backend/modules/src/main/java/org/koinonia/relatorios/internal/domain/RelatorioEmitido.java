package org.koinonia.relatorios.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;

/**
 * Relatório formal emitido — não é consulta ad-hoc, é peça de circulação:
 * EMITIDO → ENVIADO → EM_CONFERENCIA → RECEBIDO, com devolução possível até o
 * recebimento. A circulação é o que transforma número em peça de governo.
 */
@Entity
@Table(name = "relatorio_emitido")
public class RelatorioEmitido {

    @Id
    private UUID id;

    @Column(name = "organizacao_id", nullable = false)
    private UUID organizacaoId;

    @Column(nullable = false)
    private String tipo;

    @Column(name = "unidade_id", nullable = false)
    private UUID unidadeId;

    private String parametros;

    private String competencia;

    @Column(nullable = false)
    private String status;

    @Column(name = "emitido_por", nullable = false)
    private UUID emitidoPor;

    @Column(name = "emitido_em", nullable = false)
    private Instant emitidoEm;

    @Column(name = "recebido_em")
    private Instant recebidoEm;

    @Column(name = "recebido_por")
    private UUID recebidoPor;

    @Column(name = "devolvido_em")
    private Instant devolvidoEm;

    @Column(name = "motivo_devolucao")
    private String motivoDevolucao;

    protected RelatorioEmitido() {
    }

    public RelatorioEmitido(UUID organizacaoId, String tipo, UUID unidadeId, String parametros, String competencia,
                            UUID emitidoPor) {
        this.id = UUID.randomUUID();
        this.organizacaoId = organizacaoId;
        this.tipo = tipo;
        this.unidadeId = unidadeId;
        this.parametros = parametros;
        this.competencia = competencia;
        this.status = "EMITIDO";
        this.emitidoPor = emitidoPor;
        this.emitidoEm = Instant.now();
    }

    private void exigirStatus(String esperado) {
        if (!esperado.equals(status)) {
            throw ErroDominio.de(CodigoErro.RELATORIO_FORA_DO_FLUXO, "status atual: " + status)
                    .comDetalhe("statusAtual", status);
        }
    }

    public void enviar() {
        exigirStatus("EMITIDO");
        this.status = "ENVIADO";
    }

    public void iniciarConferencia() {
        exigirStatus("ENVIADO");
        this.status = "EM_CONFERENCIA";
    }

    public void receber(UUID recebidoPor) {
        exigirStatus("EM_CONFERENCIA");
        this.status = "RECEBIDO";
        this.recebidoEm = Instant.now();
        this.recebidoPor = recebidoPor;
    }

    public void devolver(String motivo) {
        if (!"ENVIADO".equals(status) && !"EM_CONFERENCIA".equals(status)) {
            throw ErroDominio.de(CodigoErro.RELATORIO_FORA_DO_FLUXO, "devolução com status: " + status)
                    .comDetalhe("statusAtual", status);
        }
        if (motivo == null || motivo.isBlank()) {
            throw ErroDominio.validacao("motivo", "motivo da devolução é obrigatório");
        }
        this.status = "DEVOLVIDO";
        this.devolvidoEm = Instant.now();
        this.motivoDevolucao = motivo.trim();
    }

    /** Reemissão após devolução — a peça corrigida volta a circular. */
    public void reemitir() {
        exigirStatus("DEVOLVIDO");
        this.status = "EMITIDO";
        this.motivoDevolucao = null;
    }

    public UUID getId() {
        return id;
    }

    public String getTipo() {
        return tipo;
    }

    public UUID getUnidadeId() {
        return unidadeId;
    }

    public String getParametros() {
        return parametros;
    }

    public String getCompetencia() {
        return competencia;
    }

    public String getStatus() {
        return status;
    }

    public Instant getEmitidoEm() {
        return emitidoEm;
    }

    public String getMotivoDevolucao() {
        return motivoDevolucao;
    }
}
