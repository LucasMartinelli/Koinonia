package org.koinonia.pessoas.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VinculoRepository extends JpaRepository<Vinculo, UUID> {

    List<Vinculo> findByUnidadeIdAndSituacao(UUID unidadeId, String situacao);

    List<Vinculo> findByPessoaId(UUID pessoaId);

    List<Vinculo> findByPessoaIdIn(java.util.Collection<UUID> pessoaIds);
}
