package org.koinonia.ebd.internal.domain;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PedidoRevistaRepository extends JpaRepository<PedidoRevista, UUID> {

    Optional<PedidoRevista> findByUnidadeIdAndAnoAndTrimestre(UUID unidadeId, int ano, int trimestre);
}
