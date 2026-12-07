package org.koinonia.grupos.api;

import java.time.LocalDate;
import java.util.UUID;

/**
 * Operações de coletivos expostas aos demais módulos.
 */
public interface GruposOperacoes {

    /**
     * Encerra todas as participações vigentes da pessoa em coletivos da unidade.
     * Efeito da transferência de membros: o destino não herda matrículas —
     * histórico preservado, nada é excluído. Chamado por orquestradores já
     * autorizados (workflow de solicitações); não revalida alçada.
     * Retorna quantas participações foram encerradas.
     */
    int encerrarParticipacoesDaPessoaNaUnidade(UUID pessoaId, UUID unidadeId, LocalDate fim);

    /** Coletivos da unidade por tipo — salas de EBD são coletivos do tipo SALA_EBD. */
    java.util.List<ColetivoInfo> coletivosDaUnidade(UUID unidadeId, String tipo);

    /** Participantes vigentes do coletivo — matrículas ativas no caso das salas. */
    java.util.List<UUID> participantesVigentes(UUID grupoId);

    /** Coletivo existe, é da unidade e do tipo informado — validação de fronteira para consumidores. */
    ColetivoInfo exigirColetivo(UUID grupoId);

    /**
     * Coletivos em que a pessoa participa vigente — resolve audiência dirigida de
     * avisos e recortes departamentais sem expor participação por dentro.
     */
    java.util.List<ColetivoInfo> coletivosVigentesDaPessoa(UUID pessoaId);

    record ColetivoInfo(UUID id, UUID unidadeId, String tipo, String nome, String departamento, boolean encerrado) {
    }
}
