package org.koinonia.acolhimento.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EncaminhamentoRepository extends JpaRepository<Encaminhamento, UUID> {

    List<Encaminhamento> findByPessoaAcolhidaId(UUID pessoaAcolhidaId);

    List<Encaminhamento> findByGrupoIdAndStatus(UUID grupoId, String status);
}
