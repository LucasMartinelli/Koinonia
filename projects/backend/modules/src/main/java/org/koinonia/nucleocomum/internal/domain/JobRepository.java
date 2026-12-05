package org.koinonia.nucleocomum.internal.domain;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface JobRepository extends JpaRepository<Job, UUID> {

    boolean existsByChaveIdempotencia(String chaveIdempotencia);

    /**
     * Reserva em transação curta. Também recupera jobs EM_EXECUCAO cuja concessão
     * expirou — com o processamento fora da transação, um worker que morre entre
     * a reserva e a finalização deixaria o job travado para sempre sem isso.
     */
    @Query(value = """
            select * from job
            where (status = 'PENDENTE'
                   and proxima_tentativa_em <= now()
                   and (bloqueado_ate is null or bloqueado_ate < now()))
               or (status = 'EM_EXECUCAO' and bloqueado_ate < now())
            order by criado_em
            limit :lote
            for update skip locked
            """, nativeQuery = true)
    List<Job> reservarPendentes(@Param("lote") int lote);

    /** Retenção da fila: jobs terminais não são arquivo histórico — auditoria cumpre esse papel. */
    @Modifying
    @Query("delete from Job j where j.status in ('CONCLUIDO', 'FALHA') and j.concluidoEm is not null and j.concluidoEm < :limite")
    int apagarTerminadosAntes(@Param("limite") Instant limite);
}
