package org.koinonia.relatorios.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RelatorioEmitidoRepository extends JpaRepository<RelatorioEmitido, UUID> {

    List<RelatorioEmitido> findByUnidadeIdOrderByEmitidoEmDesc(UUID unidadeId);

    List<RelatorioEmitido> findByUnidadeIdInAndStatusIn(List<UUID> unidadeIds, List<String> status);
}
