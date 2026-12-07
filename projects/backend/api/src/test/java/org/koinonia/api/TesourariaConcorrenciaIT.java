package org.koinonia.api;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

/**
 * Concorrência lançamento x prestação no mesmo mês — a corrida que o lock
 * consultivo por (unidade, ano, mês) elimina. Invariantes sob qualquer
 * interleaving: nada de 5xx, nada de deadlock, prestação conclui e cada
 * lançamento ou foi aceito antes da trava (201) ou recusado por mês fechado
 * (409) — e o total de aceites é exatamente o que ficou persistido.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
class TesourariaConcorrenciaIT {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:18");

    @DynamicPropertySource
    static void propriedades(DynamicPropertyRegistry registry) {
        registry.add("koinonia.identidade.provedor", () -> "dev");
        registry.add("spring.flyway.locations", () -> "classpath:db/migration,classpath:db/devseed");
        registry.add("koinonia.fila.processador-habilitado", () -> "false");
    }

    private static final UUID NORTE = UUID.fromString("00000000-0000-0000-0000-000000000102");

    @LocalServerPort
    int porta;

    static final ObjectMapper json = new ObjectMapper();
    static final HttpClient http = HttpClient.newHttpClient();

    private HttpResponse<String> executar(String metodo, String caminho, Object corpo, String token) throws Exception {
        var builder = HttpRequest.newBuilder()
                .uri(URI.create("http://localhost:" + porta + caminho))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer " + token);
        String payload = corpo == null ? "" : json.writeValueAsString(corpo);
        if ("GET".equals(metodo)) {
            builder.GET();
        } else {
            builder.POST(HttpRequest.BodyPublishers.ofString(payload));
        }
        return http.send(builder.build(), HttpResponse.BodyHandlers.ofString());
    }

    @Test
    void lancamentoConcorrenteComPrestacaoNuncaCorrompeOMes() throws Exception {
        // o fechamento nasce preguiçoso no primeiro lançamento — criá-lo antes da
        // corrida, senão a prestação não tem mês para travar (404 legítimo)
        var semente = executar("POST", "/api/v1/unidades/" + NORTE + "/tesouraria/lancamentos",
                Map.of("tipo", "ENTRADA", "categoria", "OFERTA", "valorCentavos", 1,
                        "dataLancamento", "2027-03-01", "descricao", "semente fictícia do mês"),
                "dev:tesoureiro::mfa");
        assertThat(semente.statusCode()).isEqualTo(201);

        // a semente conciliada é o que permite ao envio vencer a corrida: sem ela,
        // a pendência bloquearia o envio sempre e o teste não exercitaria a trava
        var sementeId = (String) json.readValue(semente.body(), Map.class).get("id");
        var conciliacao = executar("POST", "/api/v1/tesouraria/lancamentos/" + sementeId + "/conciliacao",
                Map.of("conciliado", true), "dev:tesoureiro::mfa");
        assertThat(conciliacao.statusCode()).isEqualTo(200);

        int paralelos = 8;
        var partida = new CountDownLatch(1);
        var statusLancamentos = new ConcurrentLinkedQueue<Integer>();
        var statusPrestacao = new ConcurrentLinkedQueue<Integer>();

        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < paralelos; i++) {
                int indice = i;
                pool.submit(() -> {
                    try {
                        partida.await();
                        var resposta = executar("POST", "/api/v1/unidades/" + NORTE + "/tesouraria/lancamentos",
                                Map.of("tipo", "ENTRADA", "categoria", "OFERTA", "valorCentavos", 1000 + indice,
                                        "dataLancamento", "2027-03-10", "descricao", "concorrência fictícia"),
                                "dev:tesoureiro::mfa");
                        statusLancamentos.add(resposta.statusCode());
                    } catch (Exception e) {
                        statusLancamentos.add(-1);
                    }
                });
            }
            pool.submit(() -> {
                try {
                    partida.await();
                    var resposta = executar("POST",
                            "/api/v1/unidades/" + NORTE + "/tesouraria/fechamentos/2027/3/envio",
                            null, "dev:tesoureiro::mfa");
                    statusPrestacao.add(resposta.statusCode());
                } catch (Exception e) {
                    statusPrestacao.add(-1);
                }
            });
            partida.countDown();
            pool.shutdown();
            assertThat(pool.awaitTermination(30, TimeUnit.SECONDS))
                    .as("sem deadlock — lock consultivo é único e de transação").isTrue();
        }

        assertThat(statusPrestacao).hasSize(1);
        assertThat(statusPrestacao)
                .as("envio ou vence a corrida antes de qualquer pendência (200) ou é recusado "
                        + "por pendência de conciliação (409) — nunca erro interno")
                .allMatch(status -> status == 200 || status == 409);
        assertThat(statusLancamentos).hasSize(paralelos);
        assertThat(statusLancamentos)
                .as("lançamento ou entra antes da trava (201) ou é recusado por mês congelado (409) — nunca erro interno")
                .allMatch(status -> status == 201 || status == 409);

        long aceitos = statusLancamentos.stream().filter(s -> s == 201).count();
        var resposta = executar("GET", "/api/v1/unidades/" + NORTE + "/tesouraria/lancamentos?ano=2027&mes=3",
                null, "dev:tesoureiro::mfa");
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> persistidos = json.readValue(resposta.body(), List.class);
        assertThat(persistidos.size())
                .as("cada aceite virou exatamente um lançamento, somado à semente — nada perdido nem duplicado")
                .isEqualTo(aceitos + 1);
    }
}
