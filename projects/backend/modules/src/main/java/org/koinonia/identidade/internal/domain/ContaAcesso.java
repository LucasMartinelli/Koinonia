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

    @Id
    private UUID id;

    @Column(name = "projeto_provedor", nullable = false)
    private String projetoProvedor;

    @Column(name = "uid_provedor", nullable = false)
    private String uidProvedor;

    @Column
    private String email;

    @Column(name = "pessoa_id")
    private UUID pessoaId;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected ContaAcesso() {
    }

    public ContaAcesso(String projetoProvedor, String uidProvedor, String email, UUID pessoaId) {
        this.id = UUID.randomUUID();
        this.projetoProvedor = projetoProvedor;
        this.uidProvedor = uidProvedor;
        this.email = email;
        this.pessoaId = pessoaId;
        this.criadoEm = Instant.now();
    }

    public void vincularPessoa(UUID pessoaId) {
        if (this.pessoaId != null && !this.pessoaId.equals(pessoaId)) {
            throw new IllegalStateException("Conta já vinculada a outra pessoa");
        }
        this.pessoaId = pessoaId;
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
}
