package org.koinonia.estrutura.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RelacaoUnidadeRepository extends JpaRepository<RelacaoUnidade, UUID> {

    List<RelacaoUnidade> findByUnidadeOrigemIdOrUnidadeDestinoId(UUID origemId, UUID destinoId);

    List<RelacaoUnidade> findAllByTipo(String tipo);
}
