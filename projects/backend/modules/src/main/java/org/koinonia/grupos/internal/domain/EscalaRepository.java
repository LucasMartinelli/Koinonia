package org.koinonia.grupos.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EscalaRepository extends JpaRepository<Escala, UUID> {

    List<Escala> findByGrupoIdOrderByInicioEm(UUID grupoId);

    List<Escala> findByGrupoIdIn(java.util.Collection<UUID> grupoIds);

    /** Filtro no banco: calendário lê apenas publicadas dentro da janela, nunca a tabela toda. */
    List<Escala> findByGrupoIdInAndStatusAndInicioEmBetweenOrderByInicioEm(
            java.util.Collection<UUID> grupoIds, String status, java.time.Instant inicio, java.time.Instant fim);
}
