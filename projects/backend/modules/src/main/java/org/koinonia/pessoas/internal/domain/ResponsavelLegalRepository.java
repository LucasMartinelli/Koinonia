package org.koinonia.pessoas.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ResponsavelLegalRepository extends JpaRepository<ResponsavelLegal, UUID> {

    List<ResponsavelLegal> findByDependenteId(UUID dependenteId);

    List<ResponsavelLegal> findByResponsavelId(UUID responsavelId);

    List<ResponsavelLegal> findByDependenteIdIn(java.util.Collection<UUID> dependenteIds);

    List<ResponsavelLegal> findByResponsavelIdIn(java.util.Collection<UUID> responsavelIds);
}
