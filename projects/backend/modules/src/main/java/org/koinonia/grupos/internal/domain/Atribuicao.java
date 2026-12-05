package org.koinonia.grupos.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.Instant;
import java.util.UUID;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;

/**
 * Atribuição de uma participação a uma escala. A resposta é única por natureza
 * (uma linha por escala+participação) e idempotente: repetir a mesma resposta é
 * no-op com sucesso; resposta diferente da já registrada é conflito — a jornada
 * exige uma resposta por atribuição. O bloqueio otimista protege escritas concorrentes.
 */
@Entity
@Table(name = "atribuicao")
public class Atribuicao {

    public static final String PENDENTE = "PENDENTE";
    public static final String CONFIRMADA = "CONFIRMADA";
    public static final String RECUSADA = "RECUSADA";

    @Id
    private UUID id;

    @Column(name = "escala_id", nullable = false)
    private UUID escalaId;

    @Column(name = "participacao_id", nullable = false)
    private UUID participacaoId;

    @Column(nullable = false)
    private String funcao;

    @Column(nullable = false)
    private String resposta;

    @Column(name = "respondido_em")
    private Instant respondidoEm;

    @Version
    @Column(nullable = false)
    private long versao;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    protected Atribuicao() {
    }

    public Atribuicao(UUID escalaId, UUID participacaoId, String funcao) {
        this.id = UUID.randomUUID();
        this.escalaId = escalaId;
        this.participacaoId = participacaoId;
        this.funcao = funcao;
        this.resposta = PENDENTE;
        this.criadoEm = Instant.now();
    }

    /**
     * Registra a resposta. Retorna true se houve mudança de estado — false quando
     * a repetição idempotente da mesma resposta é absorvida sem efeito.
     */
    public boolean responder(String novaResposta) {
        if (!CONFIRMADA.equals(novaResposta) && !RECUSADA.equals(novaResposta)) {
            throw ErroDominio.validacao("resposta", "resposta deve ser CONFIRMADA ou RECUSADA");
        }
        if (novaResposta.equals(resposta)) {
            return false;
        }
        if (!PENDENTE.equals(resposta)) {
            throw ErroDominio.de(CodigoErro.ATRIBUICAO_JA_RESPONDIDA);
        }
        this.resposta = novaResposta;
        this.respondidoEm = Instant.now();
        return true;
    }

    public UUID getId() {
        return id;
    }

    public UUID getEscalaId() {
        return escalaId;
    }

    public UUID getParticipacaoId() {
        return participacaoId;
    }

    public String getFuncao() {
        return funcao;
    }

    public String getResposta() {
        return resposta;
    }

    public Instant getRespondidoEm() {
        return respondidoEm;
    }

    public long getVersao() {
        return versao;
    }
}
