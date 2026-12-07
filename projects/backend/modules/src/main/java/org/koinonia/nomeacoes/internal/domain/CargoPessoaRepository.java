package org.koinonia.nomeacoes.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CargoPessoaRepository extends JpaRepository<CargoPessoa, UUID> {

    List<CargoPessoa> findByPessoaId(UUID pessoaId);

    List<CargoPessoa> findByUnidadeId(UUID unidadeId);
}
