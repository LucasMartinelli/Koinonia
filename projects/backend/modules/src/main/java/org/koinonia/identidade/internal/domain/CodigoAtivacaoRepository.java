package org.koinonia.identidade.internal.domain;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CodigoAtivacaoRepository extends JpaRepository<CodigoAtivacao, UUID> {

    /** Leitura sem lock — fase de validação da ativação, fora de transação. */
    Optional<CodigoAtivacao> findByCodigoHash(String codigoHash);

    /** Leitura com lock — decisões de consumo/tentativa precisam serializar na linha. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from CodigoAtivacao c where c.id = :id")
    Optional<CodigoAtivacao> buscarParaAtualizar(@Param("id") UUID id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    List<CodigoAtivacao> findByContaIdOrderByCriadoEmDesc(UUID contaId);
}
