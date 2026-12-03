package org.koinonia.api;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;
import org.yaml.snakeyaml.Yaml;

/**
 * Guarda contra divergência entre o contrato OpenAPI e a implementação: os caminhos
 * documentados em contracts/openapi/koinonia-api-v1.yaml precisam existir nos
 * controllers — e todo endpoint /api/v1 implementado precisa estar documentado.
 * O contrato gera os clientes TS/Dart dos projetos; divergência aqui vira tela quebrada.
 */
@SpringBootTest
@org.testcontainers.junit.jupiter.Testcontainers
@TestPropertySource(properties = {
        "koinonia.identidade.provedor=dev",
        "spring.flyway.locations=classpath:db/migration,classpath:db/devseed",
        "spring.main.web-application-type=servlet"
})
class ContratoOpenapiTest {

    @org.testcontainers.junit.jupiter.Container
    @org.springframework.boot.testcontainers.service.connection.ServiceConnection
    static org.testcontainers.postgresql.PostgreSQLContainer postgres =
            new org.testcontainers.postgresql.PostgreSQLContainer("postgres:18");

    @Autowired
    @org.springframework.beans.factory.annotation.Qualifier("requestMappingHandlerMapping")
    RequestMappingHandlerMapping mapeamentos;

    @Test
    void contratoEImplementacaoCobremOsMesmosCaminhos() throws Exception {
        // caminhos implementados
        Set<String> implementados = mapeamentos.getHandlerMethods().keySet().stream()
                .flatMap(info -> info.getPathPatternsCondition().getPatterns().stream())
                .map(Object::toString)
                .filter(p -> p.startsWith("/api/v1"))
                .map(p -> p.replaceAll("\\{[^}]+\\}", "{}"))
                .collect(Collectors.toCollection(TreeSet::new));

        // caminhos documentados no contrato
        Path contrato = Path.of("../../../contracts/openapi/koinonia-api-v1.yaml").normalize();
        if (!Files.exists(contrato)) {
            contrato = Path.of("contracts/openapi/koinonia-api-v1.yaml").normalize();
        }
        Set<String> documentados;
        try (InputStream entrada = Files.newInputStream(contrato)) {
            Map<String, Object> yaml = new Yaml().load(entrada);
            Map<String, Object> paths = (Map<String, Object>) yaml.get("paths");
            documentados = paths.keySet().stream()
                    .map(p -> "/api/v1" + p)
                    .map(p -> p.replaceAll("\\{[^}]+\\}", "{}"))
                    .collect(Collectors.toCollection(TreeSet::new));
        }

        // o contrato usa templates OpenAPI {id}; o Spring usa os mesmos templates — comparação direta
        Set<String> soNaImplementacao = new TreeSet<>(implementados);
        soNaImplementacao.removeAll(documentados);
        Set<String> soNoContrato = new TreeSet<>(documentados);
        soNoContrato.removeAll(implementados);

        assertThat(soNoContrato)
                .as("caminhos documentados no OpenAPI mas não implementados: " + soNoContrato)
                .isEmpty();
        assertThat(soNaImplementacao)
                .as("caminhos implementados mas não documentados no OpenAPI: " + soNaImplementacao)
                .isEmpty();
    }
}
