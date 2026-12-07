package org.koinonia.secretaria.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SolicitacaoRepository extends JpaRepository<Solicitacao, UUID> {

    List<Solicitacao> findByCustodiaUnidadeIdAndStatus(UUID unidadeId, String status);

    List<Solicitacao> findByUnidadeOrigemIdAndStatus(UUID unidadeId, String status);

    boolean existsByPessoaIdAndTipoAndStatus(UUID pessoaId, String tipo, String status);

    List<Solicitacao> findByPessoaId(UUID pessoaId);
}
