package org.koinonia.pessoas.api;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Operações do módulo de pessoas expostas aos demais módulos.
 */
public interface PessoasOperacoes {

    PessoaInfo consultar(UUID pessoaId);

    /** Consulta nominal por ids — composição de leituras entre módulos. */
    List<PessoaInfo> consultarPorIds(List<UUID> pessoaIds);

    /** Unidades em que a pessoa tem vínculo vigente — base da segmentação de avisos e agenda. */
    List<UUID> unidadesVinculadas(UUID pessoaId);

    /**
     * Cadastros ativos da unidade sem dados essenciais (nascimento ou contato) —
     * item da fila operacional de secretaria. Regra de completude fica no módulo.
     */
    long contarCadastrosIncompletos(UUID unidadeId);

    /** Cadastro mínimo com vínculo inicial: nome + categoria + unidade + início de vigência. */
    PessoaInfo cadastrar(UUID unidadeId, String nome, String categoria, LocalDate inicioVigencia,
                         LocalDate dataNascimento, String email, String telefone);

    /** Cadastro mínimo com CPF protegido — usado pela pré-habilitação de acesso. */
    PessoaInfo cadastrarComCpf(UUID unidadeId, String nome, String categoria, LocalDate inicioVigencia,
                               LocalDate dataNascimento, String email, String telefone, String cpf);

    /** Localiza por CPF dentro da organização sem expor o número. */
    Optional<PessoaInfo> localizarPorCpf(UUID organizacaoId, String cpf);

    /** Completa o CPF de cadastro já existente e vinculado à unidade informada. */
    void completarCpf(UUID pessoaId, UUID unidadeId, UUID organizacaoId, String cpf);

    /** Confirma o CPF no fluxo de ativação sem retornar dados cadastrais. */
    boolean cpfConfere(UUID pessoaId, UUID organizacaoId, String cpf);

    /**
     * Política centralizada de leitura unitária básica: passa quem tem vínculo vigente
     * na unidade ou qualquer concessão vigente nela. Presença operacional — não exige
     * papel específico nem segundo fator, porque leitura básica de unidade não é ação
     * privilegiada. Regra única consumida por agenda, calendário e demais leituras
     * unitárias; nunca reimplementar por conta.concessoes() nos consumidores.
     */
    void exigirVinculoOuConcessaoEm(UUID unidadeId);

    record PessoaInfo(UUID id, String nome, LocalDate dataNascimento, String email, String telefone) {
    }
}
