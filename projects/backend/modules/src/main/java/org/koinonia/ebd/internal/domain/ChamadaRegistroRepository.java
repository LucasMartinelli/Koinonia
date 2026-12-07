package org.koinonia.ebd.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChamadaRegistroRepository extends JpaRepository<ChamadaRegistro, UUID> {

    List<ChamadaRegistro> findByChamadaId(UUID chamadaId);

    List<ChamadaRegistro> findByChamadaIdIn(List<UUID> chamadaIds);

    void deleteByChamadaId(UUID chamadaId);
}
