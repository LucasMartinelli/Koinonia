package org.koinonia.nucleocomum.internal.domain;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import org.junit.jupiter.api.Test;

/**
 * Minimização de PII na fila persistente: ultimo_erro é trilha operacional que
 * repousa no banco e vai para backups — e-mails de mensagens de exceção são
 * mascarados antes de persistir e o texto é limitado.
 */
class JobSanitizacaoTest {

    @Test
    void email_em_mensagem_de_erro_e_mascarado_antes_de_persistir() {
        Job job = new Job("TESTE", "chave-1", "{}", Instant.now());
        job.registrarFalha(Instant.now(), "Falha ao enviar para maria.silva@igreja.org.br: timeout", 3);
        assertThat(job.getUltimoErro()).doesNotContain("maria.silva@igreja.org.br");
        assertThat(job.getUltimoErro()).contains("***@***");
    }

    @Test
    void mensagem_longa_e_truncada() {
        Job job = new Job("TESTE", "chave-2", "{}", Instant.now());
        job.registrarFalha(Instant.now(), "x".repeat(5000), 3);
        assertThat(job.getUltimoErro()).hasSize(2000);
    }

    @Test
    void erro_nulo_nao_quebra() {
        Job job = new Job("TESTE", "chave-3", "{}", Instant.now());
        job.registrarFalha(Instant.now(), null, 3);
        assertThat(job.getUltimoErro()).isNull();
    }

    @Test
    void varios_emails_na_mesma_mensagem_sao_todos_mascarados() {
        Job job = new Job("TESTE", "chave-4", "{}", Instant.now());
        job.registrarFalha(Instant.now(), "de a@b.com para c@d.org falhou", 3);
        assertThat(job.getUltimoErro()).doesNotContain("a@b.com").doesNotContain("c@d.org");
    }
}
