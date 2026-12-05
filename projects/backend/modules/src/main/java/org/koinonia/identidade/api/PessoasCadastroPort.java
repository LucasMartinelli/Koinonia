package org.koinonia.identidade.api;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Porta definida pelo consumidor (identidade) para o mínimo de cadastro de
 * pessoas necessário à pré-habilitação e à ativação de contas. Implementada pelo
 * módulo de pessoas — inversão que elimina a dependência circular identidade <-> pessoas.
 */
public interface PessoasCadastroPort {

    /** Falha com 404 se a pessoa não existir — validação de entrada da pré-habilitação. */
    void exigirPessoaCadastrada(UUID pessoaId);

    /** Cadastro mínimo com CPF protegido e vínculo inicial. Retorna o id da pessoa. */
    UUID cadastrarComCpf(UUID unidadeId, String nome, String categoria, LocalDate inicioVigencia,
                         LocalDate dataNascimento, String email, String telefone, String cpf);

    /** Id do cadastro localizado por CPF dentro da organização, sem expor o número. */
    Optional<UUID> localizarIdPorCpf(UUID organizacaoId, String cpf);

    /** Completa o CPF de cadastro já existente e vinculado à unidade informada. */
    void completarCpf(UUID pessoaId, UUID unidadeId, UUID organizacaoId, String cpf);

    /** Confirma o CPF no fluxo de ativação sem retornar dados cadastrais. */
    boolean cpfConfere(UUID pessoaId, UUID organizacaoId, String cpf);

    /** Unidades com vínculo vigente da pessoa — base do escopo de emissão de código. */
    List<UUID> unidadesVinculadas(UUID pessoaId);
}
