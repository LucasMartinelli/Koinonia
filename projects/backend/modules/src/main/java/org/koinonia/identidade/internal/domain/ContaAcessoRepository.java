package org.koinonia.identidade.internal.domain;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ContaAcessoRepository extends JpaRepository<ContaAcesso, UUID> {

    Optional<ContaAcesso> findByProjetoProvedorAndUidProvedor(String projetoProvedor, String uidProvedor);

    Optional<ContaAcesso> findByPessoaId(UUID pessoaId);

    List<ContaAcesso> findAllByPessoaId(UUID pessoaId);

    List<ContaAcesso> findAllByPessoaIdIn(java.util.Collection<UUID> pessoaIds);

    /** Serializa o ciclo de vida de concessões da conta — leitura com lock para checagem de duplicatas. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from ContaAcesso c where c.id = :id")
    Optional<ContaAcesso> buscarParaAtualizar(@Param("id") UUID id);

    /**
     * Criação concorrência-segura de conta pendente: a unicidade parcial por pessoa é
     * a última linha de defesa; quem perde a corrida não falha — apenas lê a conta vencedora.
     */
    @Modifying
    @Query(value = """
            insert into conta_acesso (id, projeto_provedor, uid_provedor, email, pessoa_id, situacao, criado_em)
            values (:id, null, null, :email, :pessoaId, 'PENDENTE_ATIVACAO', :criadoEm)
            on conflict do nothing
            """, nativeQuery = true)
    int inserirPendenteSeNaoExistir(@Param("id") UUID id, @Param("email") String email,
                                    @Param("pessoaId") UUID pessoaId, @Param("criadoEm") Instant criadoEm);
}
