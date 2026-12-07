package org.koinonia.estrutura.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UnidadeFuncaoRepository extends JpaRepository<UnidadeFuncao, UUID> {

    List<UnidadeFuncao> findByUnidadeId(UUID unidadeId);

    List<UnidadeFuncao> findByUnidadeIdIn(List<UUID> unidadeIds);

    List<UnidadeFuncao> findByFuncaoAndFimVigenciaIsNull(String funcao);
}
