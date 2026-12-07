package org.koinonia.secretaria.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DocumentoRepository extends JpaRepository<Documento, UUID> {

    List<Documento> findByPessoaIdOrderByEmitidoEmDesc(UUID pessoaId);

    List<Documento> findByUnidadeIdOrderByEmitidoEmDesc(UUID unidadeId);
}
