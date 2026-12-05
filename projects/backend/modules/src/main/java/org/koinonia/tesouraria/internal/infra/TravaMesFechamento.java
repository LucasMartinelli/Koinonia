package org.koinonia.tesouraria.internal.infra;

import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Lock consultivo de transação por (unidade, ano, mês) — serializa registrar,
 * prestar e aprovar do mesmo fechamento, inclusive quando a linha ainda não
 * existe. Sem ele, a sequência "ler status → escrever" tinha corrida real:
 * um lançamento podia entrar em mês já prestado entre a checagem e o insert.
 *
 * pg_advisory_xact_lock é liberado automaticamente no commit/rollback e a
 * ordem de aquisição é única (sempre esta trava primeiro), então não há
 * deadlock entre meses ou unidades distintas.
 */
@Component
public class TravaMesFechamento {

    private final JdbcTemplate jdbc;

    public TravaMesFechamento(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public void travar(UUID unidadeId, int ano, int mes) {
        String chave = unidadeId + ":" + ano + ":" + mes;
        jdbc.execute("select pg_advisory_xact_lock(hashtextextended(?, 17))",
                (org.springframework.jdbc.core.PreparedStatementCallback<Void>) ps -> {
                    ps.setString(1, chave);
                    ps.execute();
                    return null;
                });
    }
}
