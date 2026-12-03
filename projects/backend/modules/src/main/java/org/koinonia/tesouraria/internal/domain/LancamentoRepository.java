package org.koinonia.tesouraria.internal.domain;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LancamentoRepository extends JpaRepository<Lancamento, UUID> {

    List<Lancamento> findByUnidadeIdAndDataLancamentoBetween(UUID unidadeId, LocalDate inicio, LocalDate fim);

    List<Lancamento> findByUnidadeIdInAndDataLancamentoBetween(List<UUID> unidadeIds, LocalDate inicio, LocalDate fim);
}
