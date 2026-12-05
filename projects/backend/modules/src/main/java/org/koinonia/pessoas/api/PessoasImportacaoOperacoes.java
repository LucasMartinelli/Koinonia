package org.koinonia.pessoas.api;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/**
 * Operações de pessoas específicas do fluxo de importação assistida, segregadas
 * da API geral: quem importa não precisa — e não deve — conhecer os comandos
 * cadastrais completos do módulo. Toda a invariante de cadastro, vínculo e
 * reversão legítima permanece dentro do módulo de pessoas.
 */
public interface PessoasImportacaoOperacoes {

    /** Id da pessoa já importada com esta chave de origem — base da idempotência da execução. */
    Optional<UUID> pessoaIdPorIdentificadorExterno(String identificadorExterno);

    /** Homônimo exato por nome e nascimento — sinaliza candidato a duplicado, nunca funde. */
    boolean existeHomonimo(String nome, LocalDate dataNascimento);

    /**
     * Versão em lote da checagem de chaves — uma consulta para todas as linhas do
     * arquivo, em vez de um round trip por linha na análise e na execução.
     */
    Map<String, UUID> pessoaIdsPorIdentificadoresExternos(java.util.Collection<String> identificadores);

    /**
     * Pares (nome, nascimento) das pessoas nascidas nas datas informadas — a comparação
     * de homônimo em lote acontece na aplicação importadora. Datas distintas de um CSV
     * são poucas e pessoas por data são raras, então o volume transferido é pequeno.
     */
    List<NomeNascimento> pessoasNascidasEm(java.util.Collection<LocalDate> datas);

    record NomeNascimento(String nome, LocalDate dataNascimento) {
    }

    /**
     * Cria pessoa+vínculo a partir de linha importada, com as mesmas invariantes do
     * cadastro manual e auditoria própria. Retorna o id da pessoa criada.
     */
    UUID cadastrarImportado(UUID unidadeId, String categoriaVinculo, DadosPessoaImportada dados);

    /**
     * Reversão com preservação legítima: remove pessoas/vínculos criados pela execução
     * SOMENTE se não foram alterados depois nem ganharam vida própria (outros vínculos).
     * Processado em lote — sem consulta por pessoa dentro de loop.
     */
    Map<UUID, DestinoReversao> reverterPessoasImportadas(List<UUID> pessoaIds, Instant executadoEm);

    record DadosPessoaImportada(String nome, LocalDate dataNascimento, String email, String telefone,
                                String endereco, String bairro, String cidade, String uf, String cep,
                                String identificadorExterno) {
    }

    enum DestinoReversao {
        REVERTIDA, PRESERVADA, INEXISTENTE
    }
}
