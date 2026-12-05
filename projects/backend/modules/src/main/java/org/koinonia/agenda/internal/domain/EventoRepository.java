package org.koinonia.agenda.internal.domain;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EventoRepository extends JpaRepository<Evento, UUID> {

    List<Evento> findByUnidadeOrigemIdInAndInicioEmAfterOrderByInicioEm(List<UUID> unidadeIds, Instant apos);

    List<Evento> findByAudienciaAndStatusAndInicioEmAfterOrderByInicioEm(String audiencia, String status, Instant apos);

    /**
     * Cancelados nem saem do banco — a propagação estrutural do cancelamento vira
     * filtro de consulta, não varredura em memória. Audiência organizacional/pública
     * entra de qualquer origem; as demais só do escopo (unidade + superiores),
     * com o refinamento final na aplicação. Pageable é limite defensivo.
     */
    @Query("select e from Evento e where e.status <> 'CANCELADO' and e.inicioEm > :apos "
            + "and (e.audiencia in ('ORGANIZACAO', 'PUBLICA') or e.unidadeOrigemId in :escopo) "
            + "order by e.inicioEm")
    List<Evento> visiveisEmEscopo(@Param("escopo") List<UUID> escopo, @Param("apos") Instant apos, Pageable pageable);

    /** Agenda pública limitada aos próximos eventos — jamais a tabela inteira. */
    @Query("select e from Evento e where e.audiencia = 'PUBLICA' and e.status = 'PUBLICADO' "
            + "and e.inicioEm > :apos order by e.inicioEm")
    List<Evento> publicosFuturos(@Param("apos") Instant apos, Pageable pageable);
}
