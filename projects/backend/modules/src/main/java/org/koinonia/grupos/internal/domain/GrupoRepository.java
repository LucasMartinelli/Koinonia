package org.koinonia.grupos.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GrupoRepository extends JpaRepository<Grupo, UUID> {

    List<Grupo> findByUnidadeIdOrderByNome(UUID unidadeId);
}
