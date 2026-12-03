package org.koinonia.pessoas.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Pessoa não é sinônimo de usuário: o cadastro existe antes e independentemente de
 * conta de acesso. Dados aqui são o mínimo operacional da jornada.
 */
@Entity
@Table(name = "pessoa")
public class Pessoa {

    @Id
    private UUID id;

    @Column(nullable = false)
    private String nome;

    @Column(name = "data_nascimento")
    private LocalDate dataNascimento;

    private String email;
    private String telefone;

    @Column(name = "identificador_externo")
    private String identificadorExterno;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    @Column(name = "atualizado_em", nullable = false)
    private Instant atualizadoEm;

    protected Pessoa() {
    }

    public Pessoa(String nome, LocalDate dataNascimento, String email, String telefone) {
        if (nome == null || nome.isBlank()) {
            throw new IllegalArgumentException("nome é obrigatório");
        }
        this.id = UUID.randomUUID();
        this.nome = nome.trim();
        this.dataNascimento = dataNascimento;
        this.email = email;
        this.telefone = telefone;
        this.criadoEm = Instant.now();
        this.atualizadoEm = this.criadoEm;
    }

    public UUID getId() {
        return id;
    }

    public String getNome() {
        return nome;
    }

    public LocalDate getDataNascimento() {
        return dataNascimento;
    }

    public String getEmail() {
        return email;
    }

    public String getTelefone() {
        return telefone;
    }
}
