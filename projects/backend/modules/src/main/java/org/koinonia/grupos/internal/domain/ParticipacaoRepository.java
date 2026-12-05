package org.koinonia.grupos.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ParticipacaoRepository extends JpaRepository<Participacao, UUID> {

    List<Participacao> findByGrupoId(UUID grupoId);

    List<Participacao> findByGrupoIdAndFuncao(UUID grupoId, String funcao);

    List<Participacao> findByPessoaId(UUID pessoaId);

    List<Participacao> findByPessoaIdIn(java.util.Collection<UUID> pessoaIds);
}
