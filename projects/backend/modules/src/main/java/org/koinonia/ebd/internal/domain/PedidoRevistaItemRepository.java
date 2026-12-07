package org.koinonia.ebd.internal.domain;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PedidoRevistaItemRepository extends JpaRepository<PedidoRevistaItem, UUID> {

    List<PedidoRevistaItem> findByPedidoId(UUID pedidoId);

    Optional<PedidoRevistaItem> findByPedidoIdAndGrupoId(UUID pedidoId, UUID grupoId);
}
