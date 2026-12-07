package org.koinonia.batismo.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EdicaoBatismalRepository extends JpaRepository<EdicaoBatismal, UUID> {

    List<EdicaoBatismal> findByUnidadeIdOrderByDataDesc(UUID unidadeId);
}
