package org.koinonia.tesouraria.internal.domain;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FechamentoMensalRepository extends JpaRepository<FechamentoMensal, UUID> {

    Optional<FechamentoMensal> findByUnidadeIdAndAnoAndMes(UUID unidadeId, int ano, int mes);

    List<FechamentoMensal> findByUnidadeIdInAndAnoAndMes(List<UUID> unidadeIds, int ano, int mes);
}
