package org.koinonia.api;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

/**
 * Testes negativos de escopo e segundo fator — o que NÃO pode acontecer:
 * ficha pessoal fora de escopo, listagem de pessoas por líder, responsáveis
 * legais fora de escopo, ciência em aviso invisível e ação privilegiada sem MFA.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class AutorizacaoEscopoIT {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:18");

    @DynamicPropertySource
    static void propriedades(DynamicPropertyRegistry registry) {
        registry.add("koinonia.identidade.provedor", () -> "dev");
        registry.add("spring.flyway.locations", () -> "classpath:db/migration,classpath:db/devseed");
        registry.add("koinonia.fila.processador-habilitado", () -> "false");
    }

    private static final UUID SEDE = UUID.fromString("00000000-0000-0000-0000-000000000101");
    private static final UUID NORTE = UUID.fromString("00000000-0000-0000-0000-000000000102");
    private static final UUID PESSOA_SECRETARIA = UUID.fromString("00000000-0000-0000-0000-000000000301");
    private static final UUID PESSOA_MEMBRO = UUID.fromString("00000000-0000-0000-0000-000000000303");
    private static final UUID VINCULO_MEMBRO = UUID.fromString("00000000-0000-0000-0000-000000000403");

    @LocalServerPort
    int porta;

    static final ObjectMapper json = new ObjectMapper();
    static final HttpClient http = HttpClient.newHttpClient();

    private HttpResponse<String> executar(String metodo, String caminho, Object corpo, String token) throws Exception {
        var builder = HttpRequest.newBuilder()
                .uri(URI.create("http://localhost:" + porta + caminho))
                .header("Content-Type", "application/json");
        if (token != null) {
            builder.header("Authorization", "Bearer " + token);
        }
        String payload = corpo == null ? "" : json.writeValueAsString(corpo);
        if ("GET".equals(metodo)) {
            builder.GET();
        } else {
            builder.POST(HttpRequest.BodyPublishers.ofString(payload));
        }
        return http.send(builder.build(), HttpResponse.BodyHandlers.ofString());
    }

    @Test
    @Order(1)
    void fichaPessoalExigeEscopoMinimo() throws Exception {
        assertThat(executar("GET", "/api/v1/pessoas/" + PESSOA_MEMBRO, null, "dev:membro").statusCode())
                .as("a própria pessoa lê sua ficha").isEqualTo(200);
        assertThat(executar("GET", "/api/v1/pessoas/" + PESSOA_SECRETARIA, null, "dev:membro").statusCode())
                .as("membro não lê ficha de outra pessoa").isEqualTo(403);
        assertThat(executar("GET", "/api/v1/pessoas/" + PESSOA_MEMBRO, null, "dev:secretaria::mfa").statusCode())
                .as("operador da unidade de vínculo lê a ficha").isEqualTo(200);
        assertThat(executar("GET", "/api/v1/pessoas/" + PESSOA_MEMBRO, null, null).statusCode())
                .as("anônimo não lê ficha").isEqualTo(401);
    }

    @Test
    @Order(2)
    void listagemDePessoasDaUnidadeNaoEhParaLiderNemMembro() throws Exception {
        assertThat(executar("GET", "/api/v1/unidades/" + SEDE + "/pessoas", null, "dev:lider").statusCode())
                .as("líder não lista as pessoas da unidade").isEqualTo(403);
        assertThat(executar("GET", "/api/v1/unidades/" + SEDE + "/pessoas", null, "dev:membro").statusCode())
                .as("membro não lista as pessoas da unidade").isEqualTo(403);
        assertThat(executar("GET", "/api/v1/unidades/" + SEDE + "/pessoas", null, "dev:secretaria::mfa").statusCode())
                .as("secretaria lista as pessoas da unidade").isEqualTo(200);
    }

    @Test
    @Order(3)
    void responsaveisLegaisExigemEscopo() throws Exception {
        assertThat(executar("GET", "/api/v1/pessoas/" + PESSOA_SECRETARIA + "/responsaveis", null, "dev:membro")
                .statusCode()).as("membro não consulta responsáveis de terceiro").isEqualTo(403);
        assertThat(executar("GET", "/api/v1/pessoas/" + PESSOA_MEMBRO + "/responsaveis", null, "dev:membro")
                .statusCode()).as("dependente consulta os próprios responsáveis").isEqualTo(200);
        assertThat(executar("GET", "/api/v1/pessoas/" + PESSOA_MEMBRO + "/responsaveis", null, "dev:secretaria::mfa")
                .statusCode()).as("operador da unidade consulta responsáveis").isEqualTo(200);
    }

    @Test
    @Order(4)
    void cienciaExigeAvisoVisivelParaOMembro() throws Exception {
        var avisoNorte = executar("POST", "/api/v1/unidades/" + NORTE + "/avisos",
                Map.of("titulo", "Aviso fictício da igreja norte", "corpo", "Conteúdo fictício",
                        "audiencia", "UNIDADE", "exigeCiencia", true, "validadeInicio", "2020-01-01"),
                "dev:secretaria::mfa");
        assertThat(avisoNorte.statusCode()).isEqualTo(201);
        var avisoNorteId = json.readValue(avisoNorte.body(), Map.class).get("id").toString();

        assertThat(executar("POST", "/api/v1/me/avisos/" + avisoNorteId + "/ciencia", null, "dev:membro")
                .statusCode()).as("membro de outra unidade não registra ciência em aviso invisível").isEqualTo(403);

        var avisoSede = executar("POST", "/api/v1/unidades/" + SEDE + "/avisos",
                Map.of("titulo", "Aviso fictício da sede", "corpo", "Conteúdo fictício",
                        "audiencia", "UNIDADE", "exigeCiencia", true, "validadeInicio", "2020-01-01"),
                "dev:secretaria::mfa");
        var avisoSedeId = json.readValue(avisoSede.body(), Map.class).get("id").toString();
        assertThat(executar("POST", "/api/v1/me/avisos/" + avisoSedeId + "/ciencia", null, "dev:membro")
                .statusCode()).as("membro da unidade registra ciência").isIn(200, 201);
    }

    @Test
    @Order(5)
    void acaoPrivilegiadaExigeSegundoFator() throws Exception {
        var corpo = Map.of("fimVigencia", "2026-12-31");
        assertThat(executar("POST", "/api/v1/vinculos/" + VINCULO_MEMBRO + "/encerramento", corpo, "dev:secretaria")
                .statusCode()).as("encerramento sem segundo fator é recusado").isEqualTo(403);
        assertThat(executar("POST", "/api/v1/vinculos/" + VINCULO_MEMBRO + "/encerramento", corpo,
                "dev:secretaria::mfa").statusCode())
                .as("encerramento com segundo fator é aceito").isIn(200, 201, 204);
    }
}
