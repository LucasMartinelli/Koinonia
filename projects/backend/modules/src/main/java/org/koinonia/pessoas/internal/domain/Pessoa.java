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

    @Column(name = "cpf_hash")
    private String cpfHash;

    @Column(name = "cpf_mascarado")
    private String cpfMascarado;

    @Column(name = "identificador_externo")
    private String identificadorExterno;

    private String endereco;
    private String bairro;
    private String cidade;
    private String uf;
    private String cep;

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

    public String getEndereco() {
        return endereco;
    }

    public String getBairro() {
        return bairro;
    }

    public String getCidade() {
        return cidade;
    }

    public String getUf() {
        return uf;
    }

    public String getCep() {
        return cep;
    }

    public String getIdentificadorExterno() {
        return identificadorExterno;
    }

    public Instant getAtualizadoEm() {
        return atualizadoEm;
    }

    /** Atualização cadastral completa usada pela secretaria e pela importação. */
    public void atualizar(String nome, LocalDate dataNascimento, String email, String telefone,
                          String endereco, String bairro, String cidade, String uf, String cep) {
        if (nome != null && !nome.isBlank()) {
            this.nome = nome.trim();
        }
        this.dataNascimento = dataNascimento;
        this.email = email;
        this.telefone = telefone;
        this.endereco = endereco;
        this.bairro = bairro;
        this.cidade = cidade;
        this.uf = uf;
        this.cep = cep;
        this.atualizadoEm = Instant.now();
    }

    public void definirIdentificadorExterno(String identificador) {
        this.identificadorExterno = identificador;
    }

    public void definirCpfProtegido(String cpfHash, String cpfMascarado) {
        if (this.cpfHash != null && !this.cpfHash.equals(cpfHash)) {
            throw new IllegalStateException("Pessoa já possui CPF diferente cadastrado");
        }
        this.cpfHash = cpfHash;
        this.cpfMascarado = cpfMascarado;
        this.atualizadoEm = Instant.now();
    }

    public String getCpfHash() {
        return cpfHash;
    }

    public String getCpfMascarado() {
        return cpfMascarado;
    }
}
