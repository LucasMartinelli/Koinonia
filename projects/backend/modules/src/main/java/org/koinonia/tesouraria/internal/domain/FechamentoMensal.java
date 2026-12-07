package org.koinonia.tesouraria.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;

/**
 * Fechamento mensal da unidade — a máquina de estados da prestação de contas:
 *
 *   ABERTA → ENVIADA → EM_CONFERENCIA → HOMOLOGADA
 *                       ↘ DEVOLVIDA → (reenvio) ↗
 *
 * ABERTA e DEVOLVIDA aceitam lançamentos (devolvida é a correção com motivo
 * registrado); ENVIADA, EM_CONFERENCIA e HOMOLOGADA congelam a competência.
 * Recebimento não é homologação: quem recebe apenas confirma ciência física,
 * a homologação é ato posterior e exige segundo fator. Transições inválidas
 * são erro de domínio, nunca no-op.
 */
@Entity
@Table(name = "fechamento_mensal")
public class FechamentoMensal {

    @Id
    private UUID id;

    @Column(name = "organizacao_id", nullable = false)
    private UUID organizacaoId;

    @Column(name = "unidade_id", nullable = false)
    private UUID unidadeId;

    @Column(nullable = false)
    private int ano;

    @Column(nullable = false)
    private int mes;

    @Column(nullable = false)
    private String status;

    @Column(name = "prestado_em")
    private Instant prestadoEm;

    @Column(name = "aprovado_em")
    private Instant aprovadoEm;

    @Column(name = "aprovado_por")
    private UUID aprovadoPor;

    @Column(name = "enviado_em")
    private Instant enviadoEm;

    @Column(name = "recebido_em")
    private Instant recebidoEm;

    @Column(name = "recebido_por")
    private UUID recebidoPor;

    @Column(name = "homologado_em")
    private Instant homologadoEm;

    @Column(name = "homologado_por")
    private UUID homologadoPor;

    @Column(name = "devolvido_em")
    private Instant devolvidoEm;

    @Column(name = "devolvido_por")
    private UUID devolvidoPor;

    @Column(name = "motivo_devolucao")
    private String motivoDevolucao;

    @Column(name = "valor_recebido_centavos")
    private Long valorRecebidoCentavos;

    private String observacao;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected FechamentoMensal() {
    }

    public FechamentoMensal(UUID organizacaoId, UUID unidadeId, int ano, int mes) {
        this.id = UUID.randomUUID();
        this.organizacaoId = organizacaoId;
        this.unidadeId = unidadeId;
        this.ano = ano;
        this.mes = mes;
        this.status = "ABERTA";
        this.criadoEm = Instant.now();
    }

    /** Mês gravável: aberto ou devolvido para correção. */
    public boolean aberto() {
        return "ABERTA".equals(status) || "DEVOLVIDA".equals(status);
    }

    /** Envia a prestação ao superior — a competência congela até devolução ou homologação. */
    public void enviar() {
        if (!aberto()) {
            throw ErroDominio.de(CodigoErro.PRESTACAO_FORA_DO_FLUXO, "envio com status: " + status)
                    .comDetalhe("statusAtual", status);
        }
        this.status = "ENVIADA";
        this.enviadoEm = Instant.now();
    }

    /** Recebimento pelo superior: confirma ciência, não é homologação. */
    public void receber(UUID recebidoPor, Long valorRecebidoCentavos) {
        if (!"ENVIADA".equals(status)) {
            throw ErroDominio.de(CodigoErro.PRESTACAO_FORA_DO_FLUXO, "recebimento com status: " + status)
                    .comDetalhe("statusAtual", status);
        }
        this.status = "EM_CONFERENCIA";
        this.recebidoEm = Instant.now();
        this.recebidoPor = recebidoPor;
        this.valorRecebidoCentavos = valorRecebidoCentavos;
    }

    /** Devolução com motivo obrigatório — a unidade corrige e reenvia. */
    public void devolver(UUID devolvidoPor, String motivo) {
        if (!"EM_CONFERENCIA".equals(status) && !"ENVIADA".equals(status)) {
            throw ErroDominio.de(CodigoErro.PRESTACAO_FORA_DO_FLUXO, "devolução com status: " + status)
                    .comDetalhe("statusAtual", status);
        }
        if (motivo == null || motivo.isBlank()) {
            throw ErroDominio.validacao("motivo", "motivo da devolução é obrigatório");
        }
        this.status = "DEVOLVIDA";
        this.devolvidoEm = Instant.now();
        this.devolvidoPor = devolvidoPor;
        this.motivoDevolucao = motivo.trim();
    }

    /** Homologação — ato terminal do revisor, exige segundo fator no serviço. */
    public void homologar(UUID homologadoPor) {
        if (!"EM_CONFERENCIA".equals(status)) {
            throw ErroDominio.de(CodigoErro.PRESTACAO_FORA_DO_FLUXO, "homologação com status: " + status)
                    .comDetalhe("statusAtual", status);
        }
        this.status = "HOMOLOGADA";
        this.homologadoEm = Instant.now();
        this.homologadoPor = homologadoPor;
    }

    public UUID getId() {
        return id;
    }

    public UUID getUnidadeId() {
        return unidadeId;
    }

    public int getAno() {
        return ano;
    }

    public int getMes() {
        return mes;
    }

    public String getStatus() {
        return status;
    }

    public Instant getEnviadoEm() {
        return enviadoEm;
    }

    public Instant getRecebidoEm() {
        return recebidoEm;
    }

    public Instant getHomologadoEm() {
        return homologadoEm;
    }

    public String getMotivoDevolucao() {
        return motivoDevolucao;
    }

    public Long getValorRecebidoCentavos() {
        return valorRecebidoCentavos;
    }
}
