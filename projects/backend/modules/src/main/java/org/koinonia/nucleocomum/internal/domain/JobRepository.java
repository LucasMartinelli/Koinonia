package org.koinonia.nucleocomum.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface JobRepository extends JpaRepository<Job, UUID> {

    boolean existsByChaveIdempotencia(String chaveIdempotencia);

    @Query(value = """
            select * from job
            where status = 'PENDENTE'
              and proxima_tentativa_em <= now()
              and (bloqueado_ate is null or bloqueado_ate < now())
            order by criado_em
            limit :lote
            for update skip locked
            """, nativeQuery = true)
    List<Job> reservarPendentes(@Param("lote") int lote);
}
