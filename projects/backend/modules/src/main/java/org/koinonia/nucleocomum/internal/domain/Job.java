package org.koinonia.nucleocomum.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "job")
public class Job {

    private static final Duration ESPERA_BASE = Duration.ofSeconds(10);
    private static final Duration ESPERA_MAXIMA = Duration.ofMinutes(10);
    private static final Duration PRAZO_BLOQUEIO = Duration.ofSeconds(60);

    @Id
    private UUID id;

    @Column(nullable = false)
    private String tipo;

    @Column(name = "chave_idempotencia", nullable = false)
    private String chaveIdempotencia;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false, columnDefinition = "jsonb")
    private String payload;

    @Column(nullable = false)
    private String status;

    @Column(nullable = false)
    private int tentativas;

    @Column(name = "proxima_tentativa_em", nullable = false)
    private Instant proximaTentativaEm;

    @Column(name = "bloqueado_ate")
    private Instant bloqueadoAte;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    @Column(name = "concluido_em")
    private Instant concluidoEm;

    @Column(name = "ultimo_erro")
    private String ultimoErro;

    protected Job() {
    }

    public Job(String tipo, String chaveIdempotencia, String payload, Instant primeiraTentativaEm) {
        this.id = UUID.randomUUID();
        this.tipo = tipo;
        this.chaveIdempotencia = chaveIdempotencia;
        this.payload = payload;
        this.status = "PENDENTE";
        this.tentativas = 0;
        this.proximaTentativaEm = primeiraTentativaEm;
        this.criadoEm = Instant.now();
    }

    public void reservar(Instant agora) {
        this.status = "EM_EXECUCAO";
        this.bloqueadoAte = agora.plus(PRAZO_BLOQUEIO);
    }

    public void concluir(Instant agora) {
        this.status = "CONCLUIDO";
        this.concluidoEm = agora;
        this.bloqueadoAte = null;
    }

    /** Registra falha transitória e reagenda com backoff exponencial; esgota em FALHA definitiva. */
    public void registrarFalha(Instant agora, String erro, int maxTentativas) {
        this.tentativas++;
        this.ultimoErro = erro == null ? null : sanitizar(erro);
        this.bloqueadoAte = null;
        if (tentativas >= maxTentativas) {
            this.status = "FALHA";
            // estado terminal também carrega o instante de término — é o que
            // permite a retenção expurgar falhas antigas junto com concluídos
            this.concluidoEm = agora;
            return;
        }
        this.status = "PENDENTE";
        long fator = 1L << Math.min(tentativas - 1, 8);
        Duration espera = ESPERA_BASE.multipliedBy(fator);
        this.proximaTentativaEm = agora.plus(espera.compareTo(ESPERA_MAXIMA) > 0 ? ESPERA_MAXIMA : espera);
    }

    /**
     * Erro persistido nunca carrega PII de mensagens de exceção: e-mails são
     * mascarados e o texto é truncado — a fila é trilha operacional, não dossier.
     */
    private static String sanitizar(String erro) {
        String mascarado = erro.replaceAll("[\\w.+-]+@[\\w-]+\\.[\\w.]+", "***@***");
        return mascarado.substring(0, Math.min(mascarado.length(), 2000));
    }

    public UUID getId() {
        return id;
    }

    public String getChaveIdempotencia() {
        return chaveIdempotencia;
    }

    public String getTipo() {
        return tipo;
    }

    public String getPayload() {
        return payload;
    }

    public String getStatus() {
        return status;
    }

    public int getTentativas() {
        return tentativas;
    }

    public Instant getProximaTentativaEm() {
        return proximaTentativaEm;
    }

    public String getUltimoErro() {
        return ultimoErro;
    }
}
