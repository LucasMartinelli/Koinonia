package org.koinonia.secretaria.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SolicitacaoTrilhaRepository extends JpaRepository<SolicitacaoTrilha, UUID> {

    List<SolicitacaoTrilha> findBySolicitacaoIdOrderByCriadoEm(UUID solicitacaoId);
}
