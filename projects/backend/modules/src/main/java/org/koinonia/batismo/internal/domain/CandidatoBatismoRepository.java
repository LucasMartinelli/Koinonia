package org.koinonia.batismo.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CandidatoBatismoRepository extends JpaRepository<CandidatoBatismo, UUID> {

    List<CandidatoBatismo> findByUnidadeIdOrderByCriadoEm(UUID unidadeId);

    List<CandidatoBatismo> findByEdicaoId(UUID edicaoId);

    boolean existsByPessoaIdAndEtapaIn(UUID pessoaId, List<String> etapas);
}
