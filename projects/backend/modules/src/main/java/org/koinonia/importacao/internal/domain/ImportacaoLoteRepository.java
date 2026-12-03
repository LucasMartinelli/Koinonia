package org.koinonia.importacao.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ImportacaoLoteRepository extends JpaRepository<ImportacaoLote, UUID> {

    List<ImportacaoLote> findByUnidadeIdOrderByCriadoEmDesc(UUID unidadeId);
}
