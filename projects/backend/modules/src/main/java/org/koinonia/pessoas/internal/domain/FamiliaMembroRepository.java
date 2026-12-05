package org.koinonia.pessoas.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FamiliaMembroRepository extends JpaRepository<FamiliaMembro, UUID> {

    List<FamiliaMembro> findByFamiliaId(UUID familiaId);

    List<FamiliaMembro> findByPessoaId(UUID pessoaId);

    List<FamiliaMembro> findByPessoaIdIn(java.util.Collection<UUID> pessoaIds);
}
