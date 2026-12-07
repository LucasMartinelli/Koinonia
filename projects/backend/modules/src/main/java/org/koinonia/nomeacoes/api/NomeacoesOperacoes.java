package org.koinonia.nomeacoes.api;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * Operações de nomeações e cargos expostas aos demais módulos. Nomeação é fato
 * organizacional com vigência e autoridade — nunca implica concessão de software,
 * mas fundamenta alçadas departamentais (liderança de coletivo, superintendência
 * de EBD, coordenação de departamento).
 */
public interface NomeacoesOperacoes {

    /** Nomeações vigentes do coletivo — líderes, regentes, professores. */
    List<NomeacaoInfo> nomeacoesVigentesDoColetivo(UUID grupoId);

    /** Nomeações vigentes da pessoa em qualquer escopo. */
    List<NomeacaoInfo> nomeacoesVigentesDaPessoa(UUID pessoaId);

    /** Nomeações vigentes da unidade, opcionalmente filtradas por tipo. */
    List<NomeacaoInfo> nomeacoesVigentesDaUnidade(UUID unidadeId, String tipo);

    /** Pessoa é líder vigente do coletivo — inclui regência? Não: liderança é tipo próprio. */
    boolean ehLiderVigenteDoColetivo(UUID pessoaId, UUID grupoId);

    /** Pessoa tem nomeação vigente do tipo na unidade — superintendência, coordenação etc. */
    boolean temNomeacaoVigente(UUID pessoaId, UUID unidadeId, String tipo, String departamento);

    /**
     * Encerra todas as nomeações vigentes da pessoa na unidade com a data informada.
     * Efeito da transferência de membros: a igreja de destino não herda funções —
     * histórico preservado, nada é excluído. Retorna quantas nomeações foram encerradas.
     */
    int encerrarNomeacoesDaPessoaNaUnidade(UUID pessoaId, UUID unidadeId, LocalDate fim);

    /**
     * Encerra todas as nomeações vigentes do coletivo — efeito da dissolução:
     * professorado, liderança e regência cessam junto, com histórico preservado.
     */
    int encerrarNomeacoesDoColetivo(UUID grupoId, LocalDate fim);

    record NomeacaoInfo(UUID id, UUID pessoaId, UUID unidadeId, String tipo, String departamento,
                        UUID grupoId, String funcaoExibicao, LocalDate inicioVigencia, boolean interina) {
    }
}
