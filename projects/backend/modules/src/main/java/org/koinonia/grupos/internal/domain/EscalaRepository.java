package org.koinonia.grupos.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EscalaRepository extends JpaRepository<Escala, UUID> {

    List<Escala> findByGrupoIdOrderByInicioEm(UUID grupoId);
}
