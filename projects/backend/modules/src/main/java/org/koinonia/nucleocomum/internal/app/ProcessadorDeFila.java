package org.koinonia.nucleocomum.internal.app;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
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
 * habilitado por propriedade, nunca na API.
 *
 * Ciclo de vida em transações CURTAS — nunca uma transação abraçando o lote inteiro:
 *
 * 1. RESERVA (transação curta): SELECT FOR UPDATE SKIP LOCKED + marca EM_EXECUCAO
 *    com concessão (bloqueado_ate). Múltiplas réplicas não duplicam a reserva.
 * 2. PROCESSAMENTO (fora de transação): efeitos externos — e-mail, storage — sem
 *    conexão nem lock de banco retidos durante a chamada.
 * 3. FINALIZAÇÃO (transação curta por job): concluir ou reagendar com backoff.
 *
 * Semântica at-least-once: se o worker morrer entre 2 e 3, a concessão expira e o
 * job é reprocessado — o efeito externo pode acontecer de novo. É o preço correto
 * de não prender efeito externo a transação de banco (que jamais seria exactly-once
 * de verdade e ainda seguraria locks durante I/O).
 */
@Component
@ConditionalOnProperty(name = "koinonia.fila.processador-habilitado", havingValue = "true")
public class ProcessadorDeFila {

    private static final Logger log = LoggerFactory.getLogger(ProcessadorDeFila.class);

    private final JobRepository jobRepository;
    private final TransactionTemplate transactionTemplate;
    private final Map<String, ProcessadorDeJob> processadores;
    private final int lote;
    private final int maxTentativas;
    private final int retencaoDias;
    private final Path heartbeatPath;

    public ProcessadorDeFila(JobRepository jobRepository,
                             TransactionTemplate transactionTemplate,
                             List<ProcessadorDeJob> processadoresDisponiveis,
                             @Value("${koinonia.worker.lote:10}") int lote,
                             @Value("${koinonia.worker.max-tentativas:8}") int maxTentativas,
                             @Value("${koinonia.worker.retencao-jobs-dias:30}") int retencaoDias,
                             @Value("${koinonia.worker.heartbeat-path:/tmp/koinonia-worker-heartbeat}") String heartbeatPath) {
        this.jobRepository = jobRepository;
        this.transactionTemplate = transactionTemplate;
        this.processadores = processadoresDisponiveis.stream()
                .collect(Collectors.toMap(ProcessadorDeJob::tipo, Function.identity()));
        this.lote = lote;
        this.maxTentativas = maxTentativas;
        this.retencaoDias = retencaoDias;
        this.heartbeatPath = Path.of(heartbeatPath);
    }

    @Scheduled(fixedDelayString = "${koinonia.worker.intervalo-ms:2000}", initialDelayString = "${koinonia.worker.atraso-inicial-ms:3000}")
    public void ciclo() {
        try {
            List<Job> reservados = transactionTemplate.execute(status -> {
                List<Job> jobs = jobRepository.reservarPendentes(lote);
                Instant agora = Instant.now();
                jobs.forEach(job -> job.reservar(agora));
                return jobs;
            });
            if (reservados == null || reservados.isEmpty()) {
                registrarHeartbeat();
                return;
            }
            for (Job job : reservados) {
                processarReservado(job);
            }
            log.debug("ciclo processou {} job(s)", reservados.size());
            registrarHeartbeat();
        } catch (Exception e) {
            log.error("falha no ciclo da fila de jobs", e);
        }
    }

    /**
     * Processa fora de transação usando o payload lido na reserva; a finalização
     * é uma transação nova e curta, isolada por job — uma falha de finalização
     * não derruba os demais e a concessão expirada garante recuperação.
     */
    private void processarReservado(Job reservado) {
        String erro = null;
        ProcessadorDeJob processador = processadores.get(reservado.getTipo());
        if (processador == null) {
            log.error("nenhum processador registrado para o tipo de job {}", reservado.getTipo());
            erro = "tipo de job desconhecido: " + reservado.getTipo();
        } else {
            try {
                processador.processar(reservado.getId(), reservado.getPayload());
            } catch (Exception e) {
                log.warn("falha transitória ao processar job {} do tipo {}: {}",
                        reservado.getId(), reservado.getTipo(), e.getMessage());
                erro = e.getMessage();
            }
        }
        final String erroFinal = erro;
        try {
            transactionTemplate.executeWithoutResult(status -> {
                Job job = jobRepository.findById(reservado.getId()).orElse(null);
                if (job == null) {
                    return;
                }
                if (erroFinal == null) {
                    job.concluir(Instant.now());
                } else {
                    job.registrarFalha(Instant.now(), erroFinal, maxTentativas);
                }
            });
        } catch (Exception e) {
            // job permanece EM_EXECUCAO até a concessão expirar e ser recuperado —
            // eventual duplicidade do efeito externo é inerente ao at-least-once
            log.error("falha ao finalizar job {} — será recuperado após expirar a concessão", reservado.getId(), e);
        }
    }

    /** Retenção da fila: jobs terminais são expurgados — histórico de negócio vive na auditoria. */
    @Scheduled(fixedDelayString = "${koinonia.worker.limpeza-intervalo-ms:3600000}",
            initialDelayString = "${koinonia.worker.limpeza-atraso-inicial-ms:120000}")
    public void limparJobsTerminados() {
        try {
            Instant limite = Instant.now().minus(retencaoDias, ChronoUnit.DAYS);
            Integer removidos = transactionTemplate.execute(status -> jobRepository.apagarTerminadosAntes(limite));
            if (removidos != null && removidos > 0) {
                log.info("retenção da fila removeu {} job(s) terminados há mais de {} dias", removidos, retencaoDias);
            }
        } catch (Exception e) {
            log.warn("falha na limpeza de jobs terminados: {}", e.getMessage());
        }
    }

    private void registrarHeartbeat() {
        try {
            Files.writeString(heartbeatPath, Instant.now().toString());
        } catch (IOException e) {
            log.warn("não foi possível registrar heartbeat do worker em {}: {}", heartbeatPath, e.getMessage());
        }
    }
}
