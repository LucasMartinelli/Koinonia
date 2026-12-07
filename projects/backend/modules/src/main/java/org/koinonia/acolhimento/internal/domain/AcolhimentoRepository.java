package org.koinonia.acolhimento.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AcolhimentoRepository extends JpaRepository<Acolhimento, UUID> {

    List<Acolhimento> findByUnidadeIdOrderByCriadoEmDesc(UUID unidadeId);
}
