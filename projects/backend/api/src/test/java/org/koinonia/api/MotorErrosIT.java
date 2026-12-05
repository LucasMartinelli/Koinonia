package org.koinonia.api;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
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
 * Motor de erros ponta a ponta: envelope único em qualquer camada (advice MVC,
 * filtro de autenticação, entry point de segurança), mensagens sempre do catálogo
 * PT-BR, correlação por X-Request-ID e tradução amigável de erros de entrada.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
class MotorErrosIT {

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

    @LocalServerPort
    int porta;

    static final ObjectMapper json = new ObjectMapper();
    static final HttpClient http = HttpClient.newHttpClient();

    private HttpResponse<String> executar(String metodo, String caminho, String corpoBruto, String token,
                                          Map<String, String> cabecalhos) throws Exception {
        var builder = HttpRequest.newBuilder()
                .uri(URI.create("http://localhost:" + porta + caminho))
                .header("Content-Type", "application/json");
        if (token != null) {
            builder.header("Authorization", "Bearer " + token);
        }
        cabecalhos.forEach(builder::header);
        switch (metodo) {
            case "GET" -> builder.GET();
            case "POST" -> builder.POST(HttpRequest.BodyPublishers.ofString(corpoBruto == null ? "" : corpoBruto));
            case "DELETE" -> builder.DELETE();
            default -> throw new IllegalArgumentException(metodo);
        }
        return http.send(builder.build(), HttpResponse.BodyHandlers.ofString());
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> erro(HttpResponse<String> resposta) throws Exception {
        Map<String, Object> corpo = json.readValue(resposta.body(), Map.class);
        return (Map<String, Object>) corpo.get("erro");
    }

    @Test
    void rotaInexistenteDevolveEnvelopeCompleto() throws Exception {
        var resposta = executar("GET", "/api/v1/endereco-que-nao-existe", null, "dev:secretaria::mfa", Map.of());
        assertThat(resposta.statusCode()).isEqualTo(404);
        var erro = erro(resposta);
        assertThat(erro.get("codigo")).isEqualTo("NAO_ENCONTRADO");
        assertThat(erro.get("mensagem")).isEqualTo("Não encontramos o que você estava procurando.");
        assertThat(erro.get("idRequisicao")).isNotNull();
        assertThat(erro.get("instante")).isNotNull();
    }

    @Test
    void idRequisicaoEhPropagadoDoCabecalho() throws Exception {
        var resposta = executar("GET", "/api/v1/endereco-que-nao-existe", null, "dev:secretaria::mfa",
                Map.of("X-Request-ID", "teste-correlacao-123"));
        assertThat(resposta.headers().firstValue("X-Request-ID")).contains("teste-correlacao-123");
        assertThat(erro(resposta).get("idRequisicao")).isEqualTo("teste-correlacao-123");
    }

    @Test
    void idRequisicaoEhGeradoQuandoAusente() throws Exception {
        var resposta = executar("GET", "/api/v1/endereco-que-nao-existe", null, "dev:secretaria::mfa", Map.of());
        assertThat(resposta.headers().firstValue("X-Request-ID")).isPresent();
        assertThat(erro(resposta).get("idRequisicao")).isNotNull();
    }

    @Test
    void jsonMalformadoViraEntradaInvalidaAmigavel() throws Exception {
        var resposta = executar("POST", "/api/v1/unidades/" + SEDE + "/eventos", "{json-quebrado",
                "dev:secretaria::mfa", Map.of());
        assertThat(resposta.statusCode()).isEqualTo(400);
        var erro = erro(resposta);
        assertThat(erro.get("codigo")).isEqualTo("ENTRADA_INVALIDA");
        assertThat((String) erro.get("mensagem")).doesNotContain("JsonParse").doesNotContain("Unexpected");
    }

    @Test
    void tipoErradoNoCorpoVira400ComCampoIdentificado() throws Exception {
        // inicioEm com texto que não é data: o parser recusa — e o cliente lê PT-BR, não Jackson-ês
        String corpo = json.writeValueAsString(Map.of(
                "titulo", "Evento teste", "inicioEm", "isto-nao-e-uma-data",
                "fimEm", Instant.now().plusSeconds(90000).toString(), "audiencia", "UNIDADE"));
        var resposta = executar("POST", "/api/v1/unidades/" + SEDE + "/eventos", corpo, "dev:secretaria::mfa", Map.of());
        assertThat(resposta.statusCode()).isEqualTo(400);
        var erro = erro(resposta);
        assertThat(erro.get("codigo")).isEqualTo("ENTRADA_INVALIDA");
        var campos = (Map<String, String>) erro.get("campos");
        assertThat(campos).isNotNull();
        assertThat(campos.keySet()).anyMatch(c -> c.contains("inicioEm"));
    }

    @Test
    void uuidMalformadoNoPathVira400Nunca500() throws Exception {
        var resposta = executar("GET", "/api/v1/unidades/isto-nao-e-uuid/agenda", null, "dev:secretaria::mfa", Map.of());
        assertThat(resposta.statusCode()).isEqualTo(400);
        assertThat(erro(resposta).get("codigo")).isEqualTo("ENTRADA_INVALIDA");
    }

    @Test
    void erroDeDominioUsaMensagemDoCatalogoNaoDetalheTecnico() throws Exception {
        // membro comum tentando ação de secretaria: o detalhe técnico interno menciona
        // concessão — o cliente lê apenas a copy do catálogo
        String corpo = json.writeValueAsString(Map.of(
                "titulo", "Evento teste", "inicioEm", Instant.now().plusSeconds(86400).toString(),
                "fimEm", Instant.now().plusSeconds(90000).toString(), "audiencia", "UNIDADE"));
        var resposta = executar("POST", "/api/v1/unidades/" + SEDE + "/eventos", corpo, "dev:membro", Map.of());
        assertThat(resposta.statusCode()).isEqualTo(403);
        var erro = erro(resposta);
        assertThat(erro.get("codigo")).isEqualTo("NAO_AUTORIZADO");
        assertThat(erro.get("mensagem")).isEqualTo("Você não tem permissão para realizar esta ação.");
    }

    @Test
    void validacaoBeanDevolveCamposEmPortugues() throws Exception {
        // escala sem título: a constraint default em inglês jamais pode vazar
        String corpo = json.writeValueAsString(Map.of("grupoId", UUID.randomUUID().toString(),
                "inicioEm", Instant.now().plusSeconds(86400).toString(),
                "fimEm", Instant.now().plusSeconds(90000).toString(), "atribuicoes", java.util.List.of()));
        var resposta = executar("POST", "/api/v1/escalas", corpo, "dev:secretaria::mfa", Map.of());
        assertThat(resposta.statusCode()).isEqualTo(422);
        var erro = erro(resposta);
        assertThat(erro.get("codigo")).isEqualTo("VALIDACAO");
        var campos = (Map<String, String>) erro.get("campos");
        assertThat(campos).isNotNull();
        campos.values().forEach(mensagem -> assertThat(mensagem).doesNotContain("must "));
    }

    @Test
    void semTokenDevolveEnvelopePadraoDoEntryPoint() throws Exception {
        var resposta = executar("GET", "/api/v1/unidades/" + SEDE + "/agenda", null, null, Map.of());
        assertThat(resposta.statusCode()).isEqualTo(401);
        var erro = erro(resposta);
        assertThat(erro.get("codigo")).isEqualTo("NAO_AUTENTICADO");
        assertThat(erro.get("mensagem")).isEqualTo("Você precisa entrar na sua conta para continuar.");
        assertThat(erro.get("idRequisicao")).isNotNull();
    }

    @Test
    void tokenInvalidoDevolveCredencialInvalidaNoMesmoEnvelope() throws Exception {
        var resposta = executar("GET", "/api/v1/unidades/" + SEDE + "/agenda", null, "token-completamente-invalido",
                Map.of());
        assertThat(resposta.statusCode()).isEqualTo(401);
        var erro = erro(resposta);
        assertThat(erro.get("codigo")).isEqualTo("CREDENCIAL_INVALIDA");
        assertThat(erro.get("mensagem")).isEqualTo("Sua sessão não é mais válida. Entre na sua conta novamente.");
    }
}
