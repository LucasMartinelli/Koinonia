package org.koinonia.agenda.internal.domain;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AvisoRepository extends JpaRepository<Aviso, UUID> {

    List<Aviso> findByUnidadeOrigemIdInOrderByCriadoEmDesc(List<UUID> unidadeIds);

    List<Aviso> findByAudienciaAndStatusOrderByCriadoEmDesc(String audiencia, String status);

    /**
     * Vigência e status filtrados no banco — caixa do membro não varre a tabela.
     * Audiência organizacional/pública entra de qualquer origem; as demais só do
     * escopo (unidades do membro + superiores), com o refinamento final na aplicação.
     * Pageable é limite defensivo contra crescimento ilimitado da caixa.
     */
    @Query("select a from Aviso a where a.status = 'PUBLICADO' and a.validadeInicio <= :hoje "
            + "and (a.validadeFim is null or a.validadeFim >= :hoje) "
            + "and (a.audiencia in ('ORGANIZACAO', 'PUBLICA') or a.unidadeOrigemId in :escopo) "
            + "order by a.criadoEm desc")
    List<Aviso> vigentesVisiveisEmEscopo(@Param("escopo") List<UUID> escopo, @Param("hoje") LocalDate hoje,
                                         Pageable pageable);
}
