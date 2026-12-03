package org.koinonia.nucleocomum.internal.app;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Duration;
import java.time.Instant;
import org.koinonia.nucleocomum.api.AgendadorDeJobs;
import org.koinonia.nucleocomum.internal.domain.Job;
import org.koinonia.nucleocomum.internal.domain.JobRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AgendadorDeJobsImpl implements AgendadorDeJobs {

    private static final Logger log = LoggerFactory.getLogger(AgendadorDeJobsImpl.class);

    private final JobRepository jobRepository;
    private final ObjectMapper objectMapper;

    public AgendadorDeJobsImpl(JobRepository jobRepository, ObjectMapper objectMapper) {
        this.jobRepository = jobRepository;
        this.objectMapper = objectMapper;
    }

    /**
     * Propagação REQUIRED: junta-se à transação do chamador. A linha do job só existe
     * se o negócio também for confirmado — nunca antes, nunca sem ele.
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRED)
    public void agendar(String tipo, String chaveIdempotencia, Object payload, Duration atrasoInicial) {
        if (jobRepository.existsByChaveIdempotencia(chaveIdempotencia)) {
            log.debug("job já agendado para a chave {}, ignorando", chaveIdempotencia);
            return;
        }
        try {
            String json = objectMapper.writeValueAsString(payload);
            Instant primeiraTentativa = Instant.now().plus(atrasoInicial == null ? Duration.ZERO : atrasoInicial);
            jobRepository.save(new Job(tipo, chaveIdempotencia, json, primeiraTentativa));
        } catch (DataIntegrityViolationException e) {
            log.debug("job já agendado para a chave {} (concorrência), ignorando", chaveIdempotencia);
        } catch (Exception e) {
            throw new IllegalStateException("Falha ao serializar payload do job " + tipo, e);
        }
    }
}
