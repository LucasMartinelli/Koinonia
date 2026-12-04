package org.koinonia.api;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;

/**
 * Fixtures dev são repeatable migrations: migrações versionadas de schema não
 * podem ficar atrás de um V900 aplicado antes delas existirem.
 */
class FlywayDevseedEstruturaTest {

    @Test
    void devseedUsaApenasMigracoesRepetitiveis() throws IOException {
        Resource[] recursos = new PathMatchingResourcePatternResolver()
                .getResources("classpath*:db/devseed/*.sql");

        assertThat(recursos).isNotEmpty();
        assertThat(recursos).allSatisfy(recurso ->
                assertThat(recurso.getFilename()).startsWith("R__"));
    }
}
