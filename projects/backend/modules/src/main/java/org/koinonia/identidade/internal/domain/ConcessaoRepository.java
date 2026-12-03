package org.koinonia.identidade.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ConcessaoRepository extends JpaRepository<Concessao, UUID> {

    List<Concessao> findByContaId(UUID contaId);

    List<Concessao> findByUnidadeId(UUID unidadeId);
}
