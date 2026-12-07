package org.koinonia.acolhimento.internal.domain;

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
 * Pessoa acolhida — visitante em acompanhamento pré-cadastral. Não é membro nem
 * cadastro do rol: é o funil de cuidado que pode levar ao cadastro, nunca
 * automaticamente. Estágios: NOVO → EM_ACOMPANHAMENTO → ENCAMINHADO → INTEGRADO;
 * ARQUIVADO encerra o acompanhamento.
 */
@Entity
@Table(name = "pessoa_acolhida")
public class Acolhimento {

    @Id
    private UUID id;

    @Column(name = "organizacao_id", nullable = false)
    private UUID organizacaoId;

    @Column(name = "unidade_id", nullable = false)
    private UUID unidadeId;

    @Column(nullable = false)
    private String nome;

    private String telefone;

    private String origem;

    @Column(name = "primeiro_contato_em", nullable = false)
    private LocalDate primeiroContatoEm;

    @Column(nullable = false)
    private String estagio;

    private String observacao;

    @Column(name = "criado_por", nullable = false)
    private UUID criadoPor;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected Acolhimento() {
    }

    public Acolhimento(UUID organizacaoId, UUID unidadeId, String nome, String telefone, String origem,
                       LocalDate primeiroContatoEm, String observacao, UUID criadoPor) {
        this.id = UUID.randomUUID();
        this.organizacaoId = organizacaoId;
        this.unidadeId = unidadeId;
        this.nome = nome;
        this.telefone = telefone;
        this.origem = origem;
        this.primeiroContatoEm = primeiroContatoEm;
        this.estagio = "NOVO";
        this.observacao = observacao;
        this.criadoPor = criadoPor;
        this.criadoEm = Instant.now();
    }

    public void moverPara(String estagio) {
        var ordem = java.util.List.of("NOVO", "EM_ACOMPANHAMENTO", "ENCAMINHADO", "INTEGRADO");
        if ("ARQUIVADO".equals(estagio)) {
            this.estagio = estagio;
            return;
        }
        if (!ordem.contains(estagio) || "ARQUIVADO".equals(this.estagio)) {
            throw ErroDominio.de(CodigoErro.ENCAMINHAMENTO_FORA_DO_FLUXO, "estagio atual: " + this.estagio)
                    .comDetalhe("estagioAtual", this.estagio);
        }
        this.estagio = estagio;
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

    public String getNome() {
        return nome;
    }

    public String getTelefone() {
        return telefone;
    }

    public String getOrigem() {
        return origem;
    }

    public LocalDate getPrimeiroContatoEm() {
        return primeiroContatoEm;
    }

    public String getEstagio() {
        return estagio;
    }

    public String getObservacao() {
        return observacao;
    }
}
