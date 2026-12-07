package org.koinonia.tesouraria.internal.domain;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface LancamentoRepository extends JpaRepository<Lancamento, UUID> {

    List<Lancamento> findByUnidadeIdAndDataLancamentoBetween(UUID unidadeId, LocalDate inicio, LocalDate fim);

    List<Lancamento> findByUnidadeIdInAndDataLancamentoBetween(List<UUID> unidadeIds, LocalDate inicio, LocalDate fim);

    /** Agregação no banco — consolidado hierárquico não carrega linhas para somar em memória.
     * Movimentos internos (repasses pareados) e estornados nunca entram: repasse não é
     * receita da organização, e estornado é como se nunca tivesse existido. */
    @Query("select l.unidadeId, l.tipo, sum(l.valorCentavos) from Lancamento l "
            + "where l.unidadeId in :unidadeIds and l.dataLancamento between :inicio and :fim "
            + "and l.movimentoInterno = false and l.status <> 'ESTORNADO' "
            + "group by l.unidadeId, l.tipo")
    List<Object[]> somarPorUnidadeETipo(@Param("unidadeIds") List<UUID> unidadeIds,
                                        @Param("inicio") LocalDate inicio, @Param("fim") LocalDate fim);

    @Query("select l.categoria, l.tipo, sum(l.valorCentavos) from Lancamento l "
            + "where l.unidadeId in :unidadeIds and l.dataLancamento between :inicio and :fim "
            + "and l.movimentoInterno = false and l.status <> 'ESTORNADO' "
            + "group by l.categoria, l.tipo")
    List<Object[]> somarPorCategoriaETipo(@Param("unidadeIds") List<UUID> unidadeIds,
                                          @Param("inicio") LocalDate inicio, @Param("fim") LocalDate fim);

    /** Pendências de conciliação do mês — o envio da prestação exige zero. */
    @Query("select count(l) from Lancamento l where l.unidadeId = :unidadeId "
            + "and l.dataLancamento between :inicio and :fim and l.status = 'PENDENTE'")
    long contarPendentes(@Param("unidadeId") UUID unidadeId, @Param("inicio") LocalDate inicio,
                         @Param("fim") LocalDate fim);
}
