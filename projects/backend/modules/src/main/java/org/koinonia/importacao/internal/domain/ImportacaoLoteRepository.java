package org.koinonia.importacao.internal.domain;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ImportacaoLoteRepository extends JpaRepository<ImportacaoLote, UUID> {

    List<ImportacaoLote> findByUnidadeIdOrderByCriadoEmDesc(UUID unidadeId);

    /**
     * Serializa aprovar/executar/reverter do mesmo lote: sem o lock, duas execuções
     * concorrentes liam APROVADO juntas e passavam pela checagem de status.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select l from ImportacaoLote l where l.id = :id")
    Optional<ImportacaoLote> buscarParaAtualizar(@Param("id") UUID id);
}
