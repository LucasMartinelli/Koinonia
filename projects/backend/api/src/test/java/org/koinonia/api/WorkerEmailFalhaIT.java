package org.koinonia.api;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicBoolean;
import org.junit.jupiter.api.Test;
import org.koinonia.grupos.api.NotificacaoRespostaEscalaPayload;
import org.koinonia.nucleocomum.api.AgendadorDeJobs;
import org.koinonia.nucleocomum.api.NotificacaoPort;
import org.koinonia.nucleocomum.internal.app.ProcessadorDeFila;
import org.koinonia.nucleocomum.internal.domain.Job;
import org.koinonia.nucleocomum.internal.domain.JobRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.TestPropertySource;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

/**
 * Prova real do worker executando o ProcessadorDeFila contra a fila. Com o envio
 * de e-mail falhando, o job é retido com erro e backoff; recuperado o envio, o
 * ciclo seguinte conclui — o negócio nunca dependeu do e-mail para existir.
 * Scheduling não está habilitado no contexto da API, então o ciclo é invocado
 * manualmente e de forma determinística.
 */
@SpringBootTest
@Testcontainers
@TestPropertySource(properties = {
        "koinonia.identidade.provedor=dev",
        "koinonia.fila.processador-habilitado=true",
        "spring.flyway.locations=classpath:db/migration,classpath:db/devseed"
})
class WorkerEmailFalhaIT {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:18");

    @TestConfiguration
    static class EmailControlavel {
        static final AtomicBoolean falhar = new AtomicBoolean(true);
        static final List<String> enviados = new CopyOnWriteArrayList<>();

        @Bean
        @Primary
        NotificacaoPort notificacaoControlavel() {
            return (destinatario, assunto, corpo) -> {
                if (falhar.get()) {
                    throw new IllegalStateException("falha controlada de teste");
                }
                enviados.add(destinatario + "|" + assunto);
            };
        }
    }

    @Autowired
    AgendadorDeJobs agendador;

    @Autowired
    JobRepository jobRepository;

    @Autowired
    ProcessadorDeFila processador;

    @Autowired
    JdbcTemplate jdbc;

    @Test
    void falhaRetemJobERecuperacaoConclui() {
        EmailControlavel.falhar.set(true);
        EmailControlavel.enviados.clear();

        var payload = new NotificacaoRespostaEscalaPayload("lider@exemplo.test", "Membro Fictício",
                "Escala Fictícia", "CONFIRMADA");
        String chave = "teste-worker:" + UUID.randomUUID();
        agendador.agendar(NotificacaoRespostaEscalaPayload.TIPO_JOB, chave, payload, Duration.ZERO);

        // ciclo com envio falhando: job retido, erro registrado, retentativa agendada
        processador.ciclo();
        Job aposFalha = buscar(chave);
        assertThat(aposFalha.getStatus()).isEqualTo("PENDENTE");
        assertThat(aposFalha.getUltimoErro()).contains("falha controlada");
        assertThat(aposFalha.getTentativas()).isEqualTo(1);
        assertThat(aposFalha.getProximaTentativaEm()).isAfter(Instant.now());
        assertThat(EmailControlavel.enviados).isEmpty();

        // recuperado o provedor de e-mail, a retentativa conclui o mesmo job
        EmailControlavel.falhar.set(false);
        jdbc.update("update job set proxima_tentativa_em = now() - interval '1 second' where chave_idempotencia = ?",
                chave);
        processador.ciclo();

        Job aposRecuperacao = buscar(chave);
        assertThat(aposRecuperacao.getStatus()).isEqualTo("CONCLUIDO");
        assertThat(EmailControlavel.enviados).hasSize(1);
        assertThat(EmailControlavel.enviados.get(0)).contains("lider@exemplo.test");

        // ciclo adicional não reenvia: o trabalho é executado uma única vez
        processador.ciclo();
        assertThat(EmailControlavel.enviados).hasSize(1);
    }

    private Job buscar(String chave) {
        return jobRepository.findAll().stream()
                .filter(j -> j.getChaveIdempotencia().equals(chave))
                .findFirst().orElseThrow();
    }
}
