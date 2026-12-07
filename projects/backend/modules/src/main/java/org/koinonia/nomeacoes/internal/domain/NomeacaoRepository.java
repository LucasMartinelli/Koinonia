package org.koinonia.nomeacoes.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NomeacaoRepository extends JpaRepository<Nomeacao, UUID> {

    List<Nomeacao> findByGrupoId(UUID grupoId);

    List<Nomeacao> findByPessoaId(UUID pessoaId);

    List<Nomeacao> findByUnidadeId(UUID unidadeId);

    List<Nomeacao> findByUnidadeIdAndTipo(UUID unidadeId, String tipo);
}
