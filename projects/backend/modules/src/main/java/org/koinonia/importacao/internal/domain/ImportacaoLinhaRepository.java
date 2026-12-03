package org.koinonia.importacao.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ImportacaoLinhaRepository extends JpaRepository<ImportacaoLinha, UUID> {

    List<ImportacaoLinha> findByLoteIdOrderByNumeroLinha(UUID loteId);

    List<ImportacaoLinha> findByLoteIdAndStatus(UUID loteId, String status);
}
