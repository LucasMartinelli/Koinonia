package org.koinonia.identidade.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "conta_acesso")
public class ContaAcesso {

    public static final String PENDENTE_ATIVACAO = "PENDENTE_ATIVACAO";
    public static final String ATIVA = "ATIVA";
    public static final String SUSPENSA = "SUSPENSA";
    public static final String ENCERRADA = "ENCERRADA";

    @Id
    private UUID id;

    @Column(name = "projeto_provedor")
    private String projetoProvedor;

    @Column(name = "uid_provedor")
    private String uidProvedor;

    @Column
    private String email;

    @Column(name = "pessoa_id")
    private UUID pessoaId;

    @Column(nullable = false)
    private String situacao;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected ContaAcesso() {
    }

    /** Conta já autenticável no provedor externo — usada no provisionamento por token. */
    public ContaAcesso(String projetoProvedor, String uidProvedor, String email, UUID pessoaId) {
        this.id = UUID.randomUUID();
        this.projetoProvedor = projetoProvedor;
        this.uidProvedor = uidProvedor;
        this.email = email;
        this.pessoaId = pessoaId;
        this.situacao = ATIVA;
        this.criadoEm = Instant.now();
    }

    /** Intenção de acesso criada pela secretaria: ainda não possui credencial externa. */
    public static ContaAcesso pendente(UUID pessoaId, String email) {
        ContaAcesso conta = new ContaAcesso(null, null, email, pessoaId);
        conta.situacao = PENDENTE_ATIVACAO;
        return conta;
    }

    public void vincularPessoa(UUID pessoaId) {
        if (this.pessoaId != null && !this.pessoaId.equals(pessoaId)) {
            throw new IllegalStateException("Conta já vinculada a outra pessoa");
        }
        this.pessoaId = pessoaId;
    }

    /** Ativa a conta pendente vinculando-a à identidade recém-criada no provedor. */
    public void ativarComIdentidadeExterna(String projetoProvedor, String uidProvedor, String email) {
        if (!PENDENTE_ATIVACAO.equals(this.situacao)) {
            throw new IllegalStateException("Somente conta pendente de ativação pode ser ativada");
        }
        this.projetoProvedor = projetoProvedor;
        this.uidProvedor = uidProvedor;
        if (email != null && !email.isBlank()) {
            this.email = email;
        }
        this.situacao = ATIVA;
    }

    /** Suspende temporariamente: conta deixa de autenticar até reativação. */
    public void suspender() {
        if (!ATIVA.equals(situacao)) {
            throw new IllegalStateException("Somente conta ativa pode ser suspensa");
        }
        this.situacao = SUSPENSA;
    }

    /** Reativa conta suspensa — nunca ressuscita conta encerrada. */
    public void reativar() {
        if (!SUSPENSA.equals(situacao)) {
            throw new IllegalStateException("Somente conta suspensa pode ser reativada");
        }
        this.situacao = ATIVA;
    }

    /** Encerramento definitivo: sem caminho de volta pela API. */
    public void encerrar() {
        if (ENCERRADA.equals(situacao)) {
            throw new IllegalStateException("Conta já está encerrada");
        }
        if (PENDENTE_ATIVACAO.equals(situacao)) {
            throw new IllegalStateException("Conta pendente não se encerra — simplesmente não se ativa");
        }
        this.situacao = ENCERRADA;
    }

    public boolean autenticavel() {
        return ATIVA.equals(situacao) && projetoProvedor != null && uidProvedor != null;
    }

    public UUID getId() {
        return id;
    }

    public String getProjetoProvedor() {
        return projetoProvedor;
    }

    public String getUidProvedor() {
        return uidProvedor;
    }

    public String getEmail() {
        return email;
    }

    public UUID getPessoaId() {
        return pessoaId;
    }

    public String getSituacao() {
        return situacao;
    }
}
