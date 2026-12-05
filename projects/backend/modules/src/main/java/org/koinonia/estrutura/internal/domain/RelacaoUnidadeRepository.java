package org.koinonia.estrutura.internal.domain;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface RelacaoUnidadeRepository extends JpaRepository<RelacaoUnidade, UUID> {

    List<RelacaoUnidade> findByUnidadeOrigemIdOrUnidadeDestinoId(UUID origemId, UUID destinoId);

    List<RelacaoUnidade> findAllByTipo(String tipo);

    List<RelacaoUnidade> findAllByOrganizacaoIdAndTipo(UUID organizacaoId, String tipo);

    /**
     * Descendentes vigentes em CTE recursiva — o banco atravessa a árvore com os
     * índices de relação em vez de a aplicação varrer todas as relações da
     * organização em memória a cada consulta. UNION (não ALL) elimina repetições,
     * o que termina a recursão mesmo se um ciclo de dados existir; o limite de
     * profundidade é segunda linha de defesa. Ordenação por proximidade preserva
     * a semântica de descoberta em largura da versão em memória.
     */
    @Query(value = """
            with recursive arvore as (
                select r.destino_id as id, 1 as profundidade
                from relacao_unidade r
                where r.organizacao_id = :organizacaoId and r.tipo = 'SUBORDINACAO'
                  and r.origem_id = :unidadeId
                  and r.inicio_vigencia <= :hoje and (r.fim_vigencia is null or r.fim_vigencia >= :hoje)
                union
                select r.destino_id, a.profundidade + 1
                from relacao_unidade r
                join arvore a on r.origem_id = a.id
                where r.organizacao_id = :organizacaoId and r.tipo = 'SUBORDINACAO'
                  and r.inicio_vigencia <= :hoje and (r.fim_vigencia is null or r.fim_vigencia >= :hoje)
                  and a.profundidade < 20
            )
            select id from arvore group by id order by min(profundidade)
            """, nativeQuery = true)
    List<UUID> descendentesVigentes(@Param("organizacaoId") UUID organizacaoId, @Param("unidadeId") UUID unidadeId,
                                    @Param("hoje") LocalDate hoje);

    /** Ancestrais vigentes — mesma estratégia da descida, direção invertida. */
    @Query(value = """
            with recursive arvore as (
                select r.origem_id as id, 1 as profundidade
                from relacao_unidade r
                where r.organizacao_id = :organizacaoId and r.tipo = 'SUBORDINACAO'
                  and r.destino_id = :unidadeId
                  and r.inicio_vigencia <= :hoje and (r.fim_vigencia is null or r.fim_vigencia >= :hoje)
                union
                select r.origem_id, a.profundidade + 1
                from relacao_unidade r
                join arvore a on r.destino_id = a.id
                where r.organizacao_id = :organizacaoId and r.tipo = 'SUBORDINACAO'
                  and r.inicio_vigencia <= :hoje and (r.fim_vigencia is null or r.fim_vigencia >= :hoje)
                  and a.profundidade < 20
            )
            select id from arvore group by id order by min(profundidade)
            """, nativeQuery = true)
    List<UUID> ancestraisVigentes(@Param("organizacaoId") UUID organizacaoId, @Param("unidadeId") UUID unidadeId,
                                  @Param("hoje") LocalDate hoje);
}
