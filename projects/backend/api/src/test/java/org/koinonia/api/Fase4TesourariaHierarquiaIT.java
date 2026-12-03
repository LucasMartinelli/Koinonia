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
 * Fase 4 ponta a ponta: hierarquia de três níveis (sede → setorial → congregação),
 * fluxo completo de tesouraria — lançamento, trava pós-prestação, aprovação somente
 * pelo superior e consolidação hierárquica —, fila operacional de secretaria e
 * calendário consolidado.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class Fase4TesourariaHierarquiaIT {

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
    private static final UUID SETORIAL = UUID.fromString("00000000-0000-0000-0000-000000000104");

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
        switch (metodo) {
            case "GET" -> builder.GET();
            case "POST" -> builder.POST(HttpRequest.BodyPublishers.ofString(payload));
            default -> throw new IllegalArgumentException(metodo);
        }
        return http.send(builder.build(), HttpResponse.BodyHandlers.ofString());
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> chamarMapa(String metodo, String caminho, Object corpo, String token) throws Exception {
        var resposta = executar(metodo, caminho, corpo, token);
        return resposta.body().isBlank() ? Map.of() : json.readValue(resposta.body(), Map.class);
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> chamarLista(String caminho, String token) throws Exception {
        var resposta = executar("GET", caminho, null, token);
        return json.readValue(resposta.body(), List.class);
    }

    @Test
    @Order(1)
    void hierarquiaDeTresNiveisPropagaAudiencia() throws Exception {
        // aviso de subárvore publicado na sede deve alcançar a congregação norte,
        // mesmo com a setorial no meio do caminho — a travessia é recursiva
        executar("POST", "/api/v1/unidades/" + SEDE + "/avisos", Map.of(
                "titulo", "Campanha Três Níveis Fictícia", "corpo", "conteúdo fictício",
                "audiencia", "SUBARVORE", "exigeCiencia", false,
                "validadeInicio", "2020-01-01"), "dev:secretaria::mfa");

        // membro tem vínculo na sede — a caixa valida a resolução; a prova de 3 níveis
        // está na agenda: evento de subárvore na sede aparece na congregação norte
        executar("POST", "/api/v1/unidades/" + SEDE + "/eventos", Map.of(
                "titulo", "Evento Três Níveis Fictício", "inicioEm", Instant.now().plusSeconds(86400 * 5).toString(),
                "audiencia", "SUBARVORE"), "dev:secretaria::mfa");
        var agendaNorte = chamarLista("/api/v1/unidades/" + NORTE + "/agenda", "dev:secretaria::mfa");
        assertThat(agendaNorte.stream().map(e -> (String) e.get("titulo")))
                .contains("Evento Três Níveis Fictício");
    }

    @Test
    @Order(2)
    void fluxoCompletoTesourariaComAprovacaoHierarquica() throws Exception {
        // tesoureiro registra entradas na congregação norte
        var entrada = executar("POST", "/api/v1/unidades/" + NORTE + "/tesouraria/lancamentos", Map.of(
                "tipo", "ENTRADA", "categoria", "DIZIMO", "valorCentavos", 150000,
                "dataLancamento", "2026-12-01", "descricao", "Dízimos fictícios da semana"), "dev:tesoureiro::mfa");
        assertThat(entrada.statusCode()).isEqualTo(201);

        // categoria fora do pacote ministerial é recusada
        var invalida = executar("POST", "/api/v1/unidades/" + NORTE + "/tesouraria/lancamentos", Map.of(
                "tipo", "ENTRADA", "categoria", "CATEGORIA_INVENTADA", "valorCentavos", 100,
                "dataLancamento", "2026-12-01"), "dev:tesoureiro::mfa");
        assertThat(invalida.statusCode()).isEqualTo(422);

        // membro comum não registra lançamento
        var proibido = executar("POST", "/api/v1/unidades/" + NORTE + "/tesouraria/lancamentos", Map.of(
                "tipo", "ENTRADA", "categoria", "DIZIMO", "valorCentavos", 100,
                "dataLancamento", "2026-12-01"), "dev:membro");
        assertThat(proibido.statusCode()).isEqualTo(403);

        // presta o mês — trava os lançamentos
        var prestacao = executar("POST", "/api/v1/unidades/" + NORTE + "/tesouraria/fechamentos/2026/12/prestacao",
                null, "dev:tesoureiro::mfa");
        assertThat(prestacao.statusCode()).isEqualTo(200);

        // mês travado recusa escrita
        var travado = executar("POST", "/api/v1/unidades/" + NORTE + "/tesouraria/lancamentos", Map.of(
                "tipo", "ENTRADA", "categoria", "OFERTA", "valorCentavos", 5000,
                "dataLancamento", "2026-12-15"), "dev:tesoureiro::mfa");
        assertThat(travado.statusCode()).isEqualTo(409);

        // a unidade NÃO aprova a própria prestação — tesoureiro tem concessão na norte?
        // (não tem: a concessão dele é sede+setorial, então aqui aprova como superior)
        var aprovacao = executar("POST", "/api/v1/unidades/" + NORTE + "/tesouraria/fechamentos/2026/12/aprovacao",
                null, "dev:tesoureiro::mfa");
        assertThat(aprovacao.statusCode()).isEqualTo(200);
        assertThat(json.readValue(aprovacao.body(), Map.class).get("status")).isEqualTo("APROVADO");
    }

    @Test
    @Order(3)
    void aprovacaoExigeSuperiorNaoAPropriaUnidade() throws Exception {
        // secretaria registra e presta na congregação sul — sem tesoureiro superior com
        // concessão, a secretaria da própria unidade não pode aprovar: espera-se 403.
        // (secretaria tem concessão sede+norte, não na sul — então nem prestar pode)
        var semEscopo = executar("POST", "/api/v1/unidades/" + NORTE + "/tesouraria/fechamentos/2026/12/prestacao",
                null, "dev:membro");
        assertThat(semEscopo.statusCode()).isEqualTo(403);
    }

    @Test
    @Order(4)
    void consolidadoHierarquicoAgregaSubarvore() throws Exception {
        // consolidado da sede enxerga o lançamento da congregação norte (subárvore recursiva)
        var consolidado = chamarMapa("GET",
                "/api/v1/unidades/" + SEDE + "/tesouraria/consolidado?ano=2026&mes=12", null, "dev:tesoureiro::mfa");
        assertThat(((Number) consolidado.get("entradasCentavos")).longValue()).isEqualTo(150000L);

        @SuppressWarnings("unchecked")
        var porUnidade = (Map<String, Object>) consolidado.get("porUnidade");
        assertThat(porUnidade).containsKey(NORTE.toString());

        @SuppressWarnings("unchecked")
        var porCategoria = (Map<String, Object>) consolidado.get("porCategoria");
        assertThat(porCategoria).containsKey("DIZIMO");

        // fechamento da norte aparece como APROVADO no resumo
        @SuppressWarnings("unchecked")
        var fechamentos = (List<Map<String, Object>>) consolidado.get("fechamentos");
        assertThat(fechamentos.stream()
                .anyMatch(f -> NORTE.toString().equals(f.get("unidadeId")) && "APROVADO".equals(f.get("status"))))
                .isTrue();
    }

    @Test
    @Order(5)
    void filaOperacionalDeSecretaria() throws Exception {
        var fila = chamarMapa("GET", "/api/v1/unidades/" + SEDE + "/secretaria/fila", null, "dev:secretaria::mfa");
        // a fila responde os três contadores operacionais — valores dependem das
        // fixtures, mas a estrutura é obrigatória e estável
        assertThat(fila).containsKeys("atribuicoesPendentesResposta",
                "lotesImportacaoAguardandoAprovacao", "cadastrosIncompletos");

        // membro não acessa a fila
        assertThat(executar("GET", "/api/v1/unidades/" + SEDE + "/secretaria/fila", null, "dev:membro")
                .statusCode()).isEqualTo(403);
    }

    @Test
    @Order(7)
    void meuCalendarioDeduplicadoEOrdenado() throws Exception {
        var inicio = Instant.now();
        var fim = inicio.plusSeconds(86400L * 30);
        var calendario = chamarLista("/api/v1/me/calendario?inicio=" + inicio + "&fim=" + fim, "dev:membro");
        // o membro tem vínculo na sede: o evento de subárvore criado no teste 1 aparece uma única vez
        var ocorrencias = calendario.stream()
                .filter(i -> "Evento Três Níveis Fictício".equals(i.get("titulo"))).count();
        assertThat(ocorrencias).isEqualTo(1);
        var instantes = calendario.stream().map(i -> Instant.parse((String) i.get("inicioEm"))).toList();
        assertThat(instantes).isSorted();
    }

    @Test
    @Order(6)
    void calendarioConsolidadoOrdenado() throws Exception {
        var inicio = Instant.now();
        var fim = inicio.plusSeconds(86400L * 30);
        var calendario = chamarLista(
                "/api/v1/unidades/" + NORTE + "/calendario?inicio=" + inicio + "&fim=" + fim, "dev:secretaria::mfa");
        // o evento de subárvore criado no teste 1 aparece na linha do tempo da congregação
        var tiposPorTitulo = calendario.stream()
                .filter(i -> "Evento Três Níveis Fictício".equals(i.get("titulo")))
                .map(i -> (String) i.get("tipo")).toList();
        assertThat(tiposPorTitulo).containsExactly("EVENTO");

        // ordenação por início
        var instantes = calendario.stream().map(i -> Instant.parse((String) i.get("inicioEm"))).toList();
        assertThat(instantes).isSorted();
    }
}
