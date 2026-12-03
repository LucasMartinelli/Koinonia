package org.koinonia.agenda.internal.domain;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EventoRepository extends JpaRepository<Evento, UUID> {

    List<Evento> findByUnidadeOrigemIdInAndInicioEmAfterOrderByInicioEm(List<UUID> unidadeIds, Instant apos);

    List<Evento> findByAudienciaAndStatusAndInicioEmAfterOrderByInicioEm(String audiencia, String status, Instant apos);
}
