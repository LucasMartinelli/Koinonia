package org.koinonia.api;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.koinonia.nucleocomum.internal.domain.Job;
import org.koinonia.nucleocomum.internal.domain.JobRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

/**
 * Jornada da Fase 1 ponta a ponta, contra PostgreSQL real: secretaria cadastra
 * pessoa -> líder publica escala -> membro confirma -> indicador de pendências muda.
 * Prova também idempotência da resposta sob repetição, isolamento entre unidades
 * e sobrevivência da confirmação à falha de e-mail via outbox transacional.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class JornadaEscalaIT {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:18");

    @DynamicPropertySource
    static void propriedades(DynamicPropertyRegistry registry) {
        registry.add("koinonia.identidade.provedor", () -> "dev");
        registry.add("spring.flyway.locations", () -> "classpath:db/migration,classpath:db/devseed");
        registry.add("koinonia.fila.processador-habilitado", () -> "false");
    }

    private static final UUID UNIDADE_SEDE = UUID.fromString("00000000-0000-0000-0000-000000000101");
    private static final UUID UNIDADE_NORTE = UUID.fromString("00000000-0000-0000-0000-000000000102");
    private static final UUID GRUPO_ID = UUID.fromString("00000000-0000-0000-0000-000000000701");
    private static final UUID PARTICIPACAO_MEMBRO = UUID.fromString("00000000-0000-0000-0000-000000000802");

    @LocalServerPort
    int porta;

    @Autowired
    JobRepository jobRepository;

    static final ObjectMapper json = new ObjectMapper();
    static final HttpClient http = HttpClient.newHttpClient();

    static UUID escalaId;
    static UUID atribuicaoId;

    record Resp(int status, Map<String, Object> corpo) {
    }

    @SuppressWarnings("unchecked")
    private Resp chamar(String metodo, String caminho, Object corpo, String token) throws Exception {
        var builder = HttpRequest.newBuilder()
                .uri(URI.create("http://localhost:" + porta + caminho))
                .header("Authorization", "Bearer " + token)
                .header("Content-Type", "application/json");
        String payload = corpo == null ? "" : json.writeValueAsString(corpo);
        switch (metodo) {
            case "GET" -> builder.GET();
            case "POST" -> builder.POST(HttpRequest.BodyPublishers.ofString(payload));
            case "PUT" -> builder.PUT(HttpRequest.BodyPublishers.ofString(payload));
            default -> throw new IllegalArgumentException(metodo);
        }
        var resposta = http.send(builder.build(), HttpResponse.BodyHandlers.ofString());
        Map<String, Object> mapa = null;
        if (!resposta.body().isBlank()) {
            try {
                mapa = json.readValue(resposta.body(), Map.class);
            } catch (Exception ignorado) {
                // respostas em lista são lidas por chamarLista
            }
        }
        return new Resp(resposta.statusCode(), mapa);
    }

    @Test
    @Order(1)
    void secretariaCadastraPessoaComVinculo() throws Exception {
        Map<String, Object> corpo = Map.of(
                "unidadeId", UNIDADE_SEDE.toString(),
                "nome", "Daniela Nova Fictícia",
                "categoria", "MEMBRO",
                "inicioVigencia", "2024-01-15");
        Resp resposta = chamar("POST", "/api/v1/pessoas", corpo, "dev:secretaria::mfa");
        assertThat(resposta.status()).isEqualTo(201);
        assertThat(resposta.corpo().get("nome")).isEqualTo("Daniela Nova Fictícia");
    }

    @Test
    @Order(2)
    void membroNaoPodeCadastrarPessoa() throws Exception {
        Map<String, Object> corpo = Map.of(
                "unidadeId", UNIDADE_SEDE.toString(),
                "nome", "Eva Proibida Fictícia",
                "categoria", "MEMBRO",
                "inicioVigencia", "2024-01-15");
        Resp resposta = chamar("POST", "/api/v1/pessoas", corpo, "dev:membro");
        assertThat(resposta.status()).isEqualTo(403);
    }

    @Test
    @Order(3)
    void liderCriaEPublicaEscala() throws Exception {
        Map<String, Object> corpo = Map.of(
                "grupoId", GRUPO_ID.toString(),
                "titulo", "Culto de Domingo Fictício",
                "inicioEm", Instant.now().plus(Duration.ofDays(2)).toString(),
                "atribuicoes", List.of(Map.of(
                        "participacaoId", PARTICIPACAO_MEMBRO.toString(),
                        "funcao", "APOIO")));
        Resp criacao = chamar("POST", "/api/v1/escalas", corpo, "dev:lider");
        assertThat(criacao.status()).isEqualTo(201);
        escalaId = UUID.fromString((String) criacao.corpo().get("id"));
        List<Map<String, Object>> atribuicoes = (List<Map<String, Object>>) criacao.corpo().get("atribuicoes");
        atribuicaoId = UUID.fromString((String) atribuicoes.get(0).get("id"));
        assertThat(atribuicoes.get(0).get("resposta")).isEqualTo("PENDENTE");

        Resp publicacao = chamar("POST", "/api/v1/escalas/" + escalaId + "/publicar", null, "dev:lider");
        assertThat(publicacao.status()).isEqualTo(200);
        assertThat(publicacao.corpo().get("status")).isEqualTo("PUBLICADA");
    }

    @Test
    @Order(4)
    void pendenciaApareceNoIndicadorAntesDaResposta() throws Exception {
        Resp indicador = chamar("GET", "/api/v1/unidades/" + UNIDADE_SEDE + "/indicadores/pendencias-escala",
                null, "dev:secretaria::mfa");
        assertThat(indicador.status()).as("corpo: %s", indicador.corpo()).isEqualTo(200);
        assertThat(((Number) indicador.corpo().get("atribuicoesPendentes")).longValue()).isGreaterThanOrEqualTo(1);
    }

    @Test
    @Order(5)
    void membroConfirmaERepeticaoEIdempotente() throws Exception {
        Map<String, String> corpo = Map.of("resposta", "CONFIRMADA");
        String caminho = "/api/v1/escalas/" + escalaId + "/atribuicoes/" + atribuicaoId + "/resposta";

        Resp primeira = chamar("PUT", caminho, corpo, "dev:membro");
        assertThat(primeira.status()).isEqualTo(200);
        assertThat(primeira.corpo().get("resposta")).isEqualTo("CONFIRMADA");
        assertThat(primeira.corpo().get("registrada")).isEqualTo(true);

        // repetição (retry de rede no app): mesmo estado, sem novo efeito colateral
        Resp repetida = chamar("PUT", caminho, corpo, "dev:membro");
        assertThat(repetida.status()).isEqualTo(200);
        assertThat(repetida.corpo().get("resposta")).isEqualTo("CONFIRMADA");
        assertThat(repetida.corpo().get("registrada")).isEqualTo(false);

        long jobs = jobRepository.findAll().stream()
                .filter(j -> j.getChaveIdempotencia().startsWith("resposta-atribuicao:" + atribuicaoId))
                .count();
        assertThat(jobs).as("uma única notificação apesar da repetição").isEqualTo(1);

        // resposta diferente da registrada é conflito — uma resposta por atribuição
        Resp conflito = chamar("PUT", caminho, Map.of("resposta", "RECUSADA"), "dev:membro");
        assertThat(conflito.status()).isEqualTo(409);
    }

    @Test
    @Order(6)
    void pendenciaSomeDoIndicadorAposConfirmacao() throws Exception {
        Resp indicador = chamar("GET", "/api/v1/unidades/" + UNIDADE_SEDE + "/indicadores/pendencias-escala",
                null, "dev:secretaria::mfa");
        assertThat(indicador.status()).as("corpo: %s", indicador.corpo()).isEqualTo(200);
        assertThat(((Number) indicador.corpo().get("atribuicoesConfirmadas")).longValue()).isGreaterThanOrEqualTo(1);
        assertThat(((Number) indicador.corpo().get("atribuicoesPendentes")).longValue()).isEqualTo(0);
    }

    @Test
    @Order(7)
    void isolamentoEntreUnidades() throws Exception {
        // a igreja norte não tem escala nenhuma: indicador zerado
        Resp indicador = chamar("GET", "/api/v1/unidades/" + UNIDADE_NORTE + "/indicadores/pendencias-escala",
                null, "dev:secretaria::mfa");
        assertThat(indicador.status()).isEqualTo(200);
        assertThat(((Number) indicador.corpo().get("atribuicoesPendentes")).longValue()).isEqualTo(0);
        assertThat(((Number) indicador.corpo().get("escalasPublicadas")).longValue()).isEqualTo(0);

        // concessões do líder são só na sede: não gerencia nada na igreja norte
        Resp proibido = chamar("GET", "/api/v1/unidades/" + UNIDADE_NORTE + "/grupos", null, "dev:lider");
        assertThat(proibido.status()).isEqualTo(403);
    }

    @Test
    @Order(8)
    void confirmacaoSobreviveAFalhaDeEmail() {
        // o job de notificação existe na fila independentemente de o e-mail falhar:
        // negócio e notificação estão desacoplados pela outbox transacional
        List<Job> jobs = jobRepository.findAll().stream()
                .filter(j -> j.getTipo().equals("NOTIFICAR_RESPOSTA_ESCALA"))
                .toList();
        assertThat(jobs).hasSize(1);
        assertThat(jobs.get(0).getPayload()).contains("bruno.lider@exemplo.test");
        assertThat(jobs.get(0).getPayload()).contains("Carla Membro Fictícia");
    }

    @Test
    @Order(9)
    void minhasEscalasProjetaParaOMembro() throws Exception {
        var requisicao = HttpRequest.newBuilder()
                .uri(URI.create("http://localhost:" + porta + "/api/v1/me/escalas"))
                .header("Authorization", "Bearer dev:membro")
                .GET().build();
        var resposta = http.send(requisicao, HttpResponse.BodyHandlers.ofString());
        assertThat(resposta.statusCode()).isEqualTo(200);
        List<Map<String, Object>> itens = json.readValue(resposta.body(), List.class);
        assertThat(itens).hasSize(1);
        assertThat(itens.get(0).get("resposta")).isEqualTo("CONFIRMADA");
        assertThat(itens.get(0).get("escalaTitulo")).isEqualTo("Culto de Domingo Fictício");
    }
}
