package org.koinonia.identidade.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "codigo_ativacao")
public class CodigoAtivacao {

    public static final int MAX_TENTATIVAS = 5;

    @Id
    private UUID id;

    @Column(name = "conta_id", nullable = false)
    private UUID contaId;

    @Column(name = "pessoa_id", nullable = false)
    private UUID pessoaId;

    @Column(name = "organizacao_id", nullable = false)
    private UUID organizacaoId;

    @Column(name = "unidade_id", nullable = false)
    private UUID unidadeId;

    @Column(name = "codigo_hash", nullable = false)
    private String codigoHash;

    @Column(nullable = false)
    private int tentativas;

    @Column(name = "criado_por_conta_id", nullable = false)
    private UUID criadoPorContaId;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    @Column(name = "expira_em", nullable = false)
    private Instant expiraEm;

    @Column(name = "consumido_em")
    private Instant consumidoEm;

    @Column(name = "invalidado_em")
    private Instant invalidadoEm;

    @Column(nullable = false)
    private String finalidade;

    protected CodigoAtivacao() {
    }

    public CodigoAtivacao(UUID contaId, UUID pessoaId, UUID organizacaoId, UUID unidadeId, String codigoHash,
                          UUID criadoPorContaId, Instant expiraEm, String finalidade) {
        this.id = UUID.randomUUID();
        this.contaId = contaId;
        this.pessoaId = pessoaId;
        this.organizacaoId = organizacaoId;
        this.unidadeId = unidadeId;
        this.codigoHash = codigoHash;
        this.criadoPorContaId = criadoPorContaId;
        this.criadoEm = Instant.now();
        this.expiraEm = expiraEm;
        this.tentativas = 0;
        this.finalidade = finalidade;
    }

    public boolean utilizavelEm(Instant agora) {
        return consumidoEm == null && invalidadoEm == null && expiraEm.isAfter(agora) && tentativas < MAX_TENTATIVAS;
    }

    public void registrarTentativaInvalida() {
        tentativas++;
        if (tentativas >= MAX_TENTATIVAS) {
            invalidadoEm = Instant.now();
        }
    }

    public void invalidar() {
        if (consumidoEm == null && invalidadoEm == null) {
            invalidadoEm = Instant.now();
        }
    }

    public void consumir() {
        if (!utilizavelEm(Instant.now())) {
            throw new IllegalStateException("Código de ativação não está utilizável");
        }
        consumidoEm = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getContaId() {
        return contaId;
    }

    public UUID getPessoaId() {
        return pessoaId;
    }

    public UUID getOrganizacaoId() {
        return organizacaoId;
    }

    public UUID getUnidadeId() {
        return unidadeId;
    }

    public String getCodigoHash() {
        return codigoHash;
    }

    public int getTentativas() {
        return tentativas;
    }

    public Instant getExpiraEm() {
        return expiraEm;
    }

    public String getFinalidade() {
        return finalidade;
    }
}
