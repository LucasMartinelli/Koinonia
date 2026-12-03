package org.koinonia.agenda.internal.domain;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CienciaAvisoRepository extends JpaRepository<CienciaAviso, UUID> {

    Optional<CienciaAviso> findByAvisoIdAndPessoaId(UUID avisoId, UUID pessoaId);

    long countByAvisoId(UUID avisoId);

    List<CienciaAviso> findByPessoaId(UUID pessoaId);
}
