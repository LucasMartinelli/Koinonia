package org.koinonia.ebd.internal.domain;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChamadaEbdRepository extends JpaRepository<ChamadaEbd, UUID> {

    Optional<ChamadaEbd> findByGrupoIdAndData(UUID grupoId, LocalDate data);

    List<ChamadaEbd> findByGrupoIdOrderByDataDesc(UUID grupoId);

    List<ChamadaEbd> findByUnidadeIdAndData(UUID unidadeId, LocalDate data);
}
