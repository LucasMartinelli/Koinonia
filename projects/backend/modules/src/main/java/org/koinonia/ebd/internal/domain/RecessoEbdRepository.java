package org.koinonia.ebd.internal.domain;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RecessoEbdRepository extends JpaRepository<RecessoEbd, UUID> {

    boolean existsByUnidadeIdAndData(UUID unidadeId, LocalDate data);

    List<RecessoEbd> findByUnidadeIdOrderByData(UUID unidadeId);

    List<RecessoEbd> findByUnidadeIdAndDataBetween(UUID unidadeId, LocalDate inicio, LocalDate fim);
}
