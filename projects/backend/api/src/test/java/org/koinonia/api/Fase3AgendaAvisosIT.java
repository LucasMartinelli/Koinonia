package org.koinonia.api;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Instant;
import java.util.List;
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
 * Fase 3 ponta a ponta: visibilidade por audiência resolvida sobre a hierarquia,
 * cancelamento que propaga estruturalmente (evento nunca recopiado), projeção pública
 * anônima com whitelist de campos, e avisos com ciência explícita idempotente.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class Fase3AgendaAvisosIT {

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

    @LocalServerPort
    int porta;

    static final ObjectMapper json = new ObjectMapper();
    static final HttpClient http = HttpClient.newHttpClient();

    static UUID eventoSubarvoreId;
    static UUID avisoId;

    @SuppressWarnings("unchecked")
    private Map<String, Object> chamarMapa(String metodo, String caminho, Object corpo, String token) throws Exception {
        var resposta = executar(metodo, caminho, corpo, token);
        return resposta.body().isBlank() ? Map.of() : json.readValue(resposta.body(), Map.class);
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> chamarLista(String metodo, String caminho, String token) throws Exception {
        var resposta = executar(metodo, caminho, null, token);
        return json.readValue(resposta.body(), List.class);
    }

    private HttpResponse<String> executar(String metodo, String caminho, Object corpo, String token) throws Exception {
        var builder = HttpRequest.newBuilder()
                .uri(URI.create("http://localhost:" + porta + caminho))
                .header("Content-Type", "application/json");
        if (token != null) {
            builder.header("Authorization", "Bearer " + token);
        }
        String payload = corpo == null ? "" : json.writeValueAsString(corpo);
        switch (metodo) {
            case "GET" -> builder.GET();
            case "POST" -> builder.POST(HttpRequest.BodyPublishers.ofString(payload));
            default -> throw new IllegalArgumentException(metodo);
        }
        return http.send(builder.build(), HttpResponse.BodyHandlers.ofString());
    }

    private String criarEvento(UUID unidade, String titulo, String audiencia) throws Exception {
        var resposta = executar("POST", "/api/v1/unidades/" + unidade + "/eventos", Map.of(
                "titulo", titulo, "inicioEm", Instant.now().plusSeconds(86400 * 7).toString(),
                "audiencia", audiencia, "local", "Igreja fictícia"), "dev:secretaria::mfa");
        assertThat(resposta.statusCode()).as("criar evento " + titulo).isEqualTo(201);
        return (String) json.readValue(resposta.body(), Map.class).get("id");
    }

    @Test
    @Order(1)
    void visibilidadePorAudienciaResolvidaNaHierarquia() throws Exception {
        // três eventos: público na sede, restrito à norte, e de subárvore na sede
        criarEvento(SEDE, "Culto Público Fictício", "PUBLICA");
        String restritoNorte = criarEvento(NORTE, "Reunião Interna Norte Fictícia", "UNIDADE");
        eventoSubarvoreId = UUID.fromString(criarEvento(SEDE, "Campanha Ministerial Fictícia", "SUBARVORE"));

        // agenda da norte: vê o público, o próprio restrito e o de subárvore da sede (ancestral)
        var agendaNorte = chamarLista("GET", "/api/v1/unidades/" + NORTE + "/agenda", "dev:secretaria::mfa");
        var titulosNorte = agendaNorte.stream().map(e -> (String) e.get("titulo")).toList();
        assertThat(titulosNorte).contains("Culto Público Fictício", "Reunião Interna Norte Fictícia",
                "Campanha Ministerial Fictícia");

        // agenda da sede: vê o público e o de subárvore, mas NÃO o restrito da norte
        var agendaSede = chamarLista("GET", "/api/v1/unidades/" + SEDE + "/agenda", "dev:secretaria::mfa");
        var titulosSede = agendaSede.stream().map(e -> (String) e.get("titulo")).toList();
        assertThat(titulosSede).contains("Culto Público Fictício", "Campanha Ministerial Fictícia");
        assertThat(titulosSede).doesNotContain("Reunião Interna Norte Fictícia");
    }

    @Test
    @Order(2)
    void cancelamentoPropagaEstruturalmente() throws Exception {
        var resposta = executar("POST", "/api/v1/eventos/" + eventoSubarvoreId + "/cancelamento", null, "dev:secretaria::mfa");
        assertThat(resposta.statusCode()).isEqualTo(200);

        // some da agenda da norte sem nenhuma sincronização — a mesma linha era referenciada
        var agendaNorte = chamarLista("GET", "/api/v1/unidades/" + NORTE + "/agenda", "dev:secretaria::mfa");
        assertThat(agendaNorte.stream().map(e -> (String) e.get("titulo")))
                .doesNotContain("Campanha Ministerial Fictícia");
    }

    @Test
    @Order(3)
    void projecaoPublicaAnonimaComWhitelist() throws Exception {
        // sem token — superfície anônima
        var agenda = chamarLista("GET", "/api/v1/publico/agenda", null);
        assertThat(agenda).isNotEmpty();
        var titulos = agenda.stream().map(e -> (String) e.get("titulo")).toList();
        assertThat(titulos).contains("Culto Público Fictício");
        assertThat(titulos).doesNotContain("Reunião Interna Norte Fictícia", "Campanha Ministerial Fictícia");

        // whitelist: nada de descrição, grupo ou status — só o que o visitante precisa
        var evento = agenda.getFirst();
        assertThat(evento.keySet()).containsExactlyInAnyOrder(
                "id", "titulo", "local", "inicioEm", "fimEm", "unidadeOrigemId");
    }

    @Test
    @Order(4)
    void avisoComCienciaExplicitaIdempotente() throws Exception {
        // secretaria publica aviso ministerial exigindo ciência
        var publicado = chamarMapa("POST", "/api/v1/unidades/" + SEDE + "/avisos", Map.of(
                "titulo", "Aviso Ministerial Fictício", "corpo", "Conteúdo fictício do aviso",
                "audiencia", "ORGANIZACAO", "exigeCiencia", true,
                "validadeInicio", "2020-01-01"), "dev:secretaria::mfa");
        avisoId = UUID.fromString((String) publicado.get("id"));

        // membro vê na caixa com ciência pendente
        var caixa = chamarLista("GET", "/api/v1/me/avisos", "dev:membro");
        var item = caixa.stream().filter(a -> avisoId.toString().equals(a.get("id"))).findFirst();
        assertThat(item).isPresent();
        assertThat(item.get().get("cienciaPendente")).isEqualTo(true);

        // registra ciência duas vezes — a segunda é no-op idempotente
        assertThat(executar("POST", "/api/v1/me/avisos/" + avisoId + "/ciencia", null, "dev:membro").statusCode())
                .isEqualTo(200);
        assertThat(executar("POST", "/api/v1/me/avisos/" + avisoId + "/ciencia", null, "dev:membro").statusCode())
                .isEqualTo(200);

        // pendência resolvida e continua única
        var caixaDepois = chamarLista("GET", "/api/v1/me/avisos", "dev:membro");
        var itemDepois = caixaDepois.stream().filter(a -> avisoId.toString().equals(a.get("id"))).findFirst();
        assertThat(itemDepois).isPresent();
        assertThat(itemDepois.get().get("cienciaPendente")).isEqualTo(false);
    }

    @Test
    @Order(5)
    void avisoRevogadoSomeDaCaixa() throws Exception {
        assertThat(executar("POST", "/api/v1/avisos/" + avisoId + "/revogacao", null, "dev:secretaria::mfa").statusCode())
                .isEqualTo(200);
        var caixa = chamarLista("GET", "/api/v1/me/avisos", "dev:membro");
        assertThat(caixa.stream().map(a -> (String) a.get("id")))
                .doesNotContain(avisoId.toString());
    }

    @Test
    @Order(6)
    void agendaInternaExigeVinculoOuConcessao() throws Exception {
        // Carla tem vínculo apenas na sede: lê a agenda da sede, mas não a da norte
        var sedeOk = executar("GET", "/api/v1/unidades/" + SEDE + "/agenda", null, "dev:membro");
        assertThat(sedeOk.statusCode()).isEqualTo(200);
        var norteProibido = executar("GET", "/api/v1/unidades/" + NORTE + "/agenda", null, "dev:membro");
        assertThat(norteProibido.statusCode()).isEqualTo(403);
    }

    @Test
    @Order(7)
    void membroNaoPublicaEventoNemAviso() throws Exception {
        assertThat(executar("POST", "/api/v1/unidades/" + SEDE + "/eventos", Map.of(
                "titulo", "Tentativa Fictícia", "inicioEm", Instant.now().plusSeconds(86400).toString(),
                "audiencia", "PUBLICA"), "dev:membro").statusCode()).isEqualTo(403);
        assertThat(executar("POST", "/api/v1/unidades/" + SEDE + "/avisos", Map.of(
                "titulo", "Tentativa", "corpo", "x", "audiencia", "ORGANIZACAO",
                "exigeCiencia", false, "validadeInicio", "2020-01-01"), "dev:membro").statusCode()).isEqualTo(403);
    }
}
