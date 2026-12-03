package org.koinonia.pessoas.api;

import java.time.LocalDate;
import java.util.List;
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

    record PessoaInfo(UUID id, String nome, LocalDate dataNascimento, String email, String telefone) {
    }
}
