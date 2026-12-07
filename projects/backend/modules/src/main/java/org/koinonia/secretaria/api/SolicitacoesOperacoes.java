package org.koinonia.secretaria.api;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Operações de solicitações processuais expostas aos demais módulos. Solicitação
 * é trâmite com custódia: cada etapa pertence a um nível da hierarquia, visibilidade
 * de supervisão não concede alçada de agir, e a conclusão dispara os efeitos
 * organizacionais — nunca a criação.
 */
public interface SolicitacoesOperacoes {

    /** Pessoa tem solicitação aberta do tipo — impede duplicidade de trâmite. */
    boolean temSolicitacaoAberta(UUID pessoaId, String tipo);

    /** Solicitação concluída do tipo para a pessoa — pré-condição de emissões dependentes. */
    boolean temSolicitacaoConcluida(UUID pessoaId, String tipo);

    record SolicitacaoInfo(UUID id, String tipo, UUID pessoaId, UUID unidadeOrigemId, UUID unidadeDestinoId,
                           String status, String etapa, UUID custodiaUnidadeId, String detalhe,
                           Instant criadoEm) {
    }

    /** Consulta por id para composição de leituras — documentos, batismo. */
    SolicitacaoInfo consultar(UUID solicitacaoId);

    /** Trilha de pareceres e movimentos, em ordem cronológica. */
    List<TrilhaInfo> trilha(UUID solicitacaoId);

    record TrilhaInfo(String acao, String etapa, UUID unidadeId, String parecer, Instant criadoEm) {
    }
}
