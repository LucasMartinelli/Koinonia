package org.koinonia.identidade.internal.domain;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContaAcessoRepository extends JpaRepository<ContaAcesso, UUID> {

    Optional<ContaAcesso> findByProjetoProvedorAndUidProvedor(String projetoProvedor, String uidProvedor);
}
