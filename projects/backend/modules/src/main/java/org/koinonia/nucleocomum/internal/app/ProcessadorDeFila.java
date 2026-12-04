package org.koinonia.nucleocomum.internal.app;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.koinonia.nucleocomum.api.ProcessadorDeJob;
import org.koinonia.nucleocomum.internal.domain.Job;
import org.koinonia.nucleocomum.internal.domain.JobRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Reserva e processa jobs da fila persistente. Só existe no processo worker:
 * habilitado por propriedade, nunca na API. Cada ciclo reserva um lote com
 * FOR UPDATE SKIP LOCKED, permitindo múltiplas réplicas do worker sem dupla execução.
 */
@Component
@ConditionalOnProperty(name = "koinonia.fila.processador-habilitado", havingValue = "true")
public class ProcessadorDeFila {

    private static final Logger log = LoggerFactory.getLogger(ProcessadorDeFila.class);

    private final JobRepository jobRepository;
    private final TransactionTemplate transactionTemplate;
    private final Map<String, ProcessadorDeJob> processadores;
    private final int lote;
    private final Path heartbeatPath;

    public ProcessadorDeFila(JobRepository jobRepository,
                             TransactionTemplate transactionTemplate,
                             List<ProcessadorDeJob> processadoresDisponiveis,
                             @Value("${koinonia.worker.lote:10}") int lote,
                             @Value("${koinonia.worker.heartbeat-path:/tmp/koinonia-worker-heartbeat}") String heartbeatPath) {
        this.jobRepository = jobRepository;
        this.transactionTemplate = transactionTemplate;
        this.processadores = processadoresDisponiveis.stream()
                .collect(Collectors.toMap(ProcessadorDeJob::tipo, Function.identity()));
        this.lote = lote;
        this.heartbeatPath = Path.of(heartbeatPath);
    }

    @Scheduled(fixedDelayString = "${koinonia.worker.intervalo-ms:2000}", initialDelayString = "${koinonia.worker.atraso-inicial-ms:3000}")
    public void ciclo() {
        try {
            Integer processados = transactionTemplate.execute(status -> {
                List<Job> jobs = jobRepository.reservarPendentes(lote);
                int contador = 0;
                for (Job job : jobs) {
                    processar(job);
                    contador++;
                }
                return contador;
            });
            if (processados != null && processados > 0) {
                log.debug("ciclo processou {} job(s)", processados);
            }
            registrarHeartbeat();
        } catch (Exception e) {
            log.error("falha no ciclo da fila de jobs", e);
        }
    }

    private void registrarHeartbeat() {
        try {
            Files.writeString(heartbeatPath, Instant.now().toString());
        } catch (IOException e) {
            log.warn("não foi possível registrar heartbeat do worker em {}: {}", heartbeatPath, e.getMessage());
        }
    }

    private void processar(Job job) {
        Instant agora = Instant.now();
        job.reservar(agora);
        ProcessadorDeJob processador = processadores.get(job.getTipo());
        if (processador == null) {
            log.error("nenhum processador registrado para o tipo de job {}", job.getTipo());
            job.registrarFalha(agora, "tipo de job desconhecido: " + job.getTipo());
            return;
        }
        try {
            processador.processar(job.getId(), job.getPayload());
            job.concluir(Instant.now());
        } catch (Exception e) {
            log.warn("falha transitória ao processar job {} do tipo {}: {}", job.getId(), job.getTipo(), e.getMessage());
            job.registrarFalha(Instant.now(), e.getMessage());
        }
    }
}
