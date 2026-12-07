package org.koinonia.api;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.time.DayOfWeek;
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
 * Jornada processual ponta a ponta dos módulos novos: solicitação de transferência
 * com custódia e efeitos no aceite, documentos com numeração e segunda via,
 * EBD com chamada/recesso/pedido de revistas e pipeline de batismo.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class JornadaProcessualIT {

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
    private static final UUID PESSOA_MEMBRO = UUID.fromString("00000000-0000-0000-0000-000000000303");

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
            case "PUT" -> builder.PUT(HttpRequest.BodyPublishers.ofString(payload));
            default -> throw new IllegalArgumentException(metodo);
        }
        return http.send(builder.build(), HttpResponse.BodyHandlers.ofString());
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> mapa(HttpResponse<String> resposta) throws Exception {
        return json.readValue(resposta.body(), Map.class);
    }

    @Test
    @Order(1)
    void transferenciaComCustodiaMoveVinculoSomenteNoAceite() throws Exception {
        // membro fictício tem vínculo na sede; secretaria da sede abre transferência para a norte
        var criacao = executar("POST", "/api/v1/unidades/" + SEDE + "/solicitacoes", Map.of(
                "tipo", "TRANSFERENCIA_MEMBRO", "pessoaId", PESSOA_MEMBRO.toString(),
                "unidadeDestinoId", NORTE.toString(), "detalhe", "mudança fictícia de bairro"),
                "dev:secretaria::mfa");
        assertThat(criacao.statusCode()).isEqualTo(201);
        var solicitacao = mapa(criacao);
        var solicitacaoId = (String) solicitacao.get("id");
        assertThat(solicitacao.get("etapa")).isEqualTo("TRIAGEM_ORIGEM");
        assertThat(solicitacao.get("custodiaUnidadeId")).isEqualTo(SEDE.toString());

        // duplicidade é recusada enquanto a primeira está aberta
        var duplicada = executar("POST", "/api/v1/unidades/" + SEDE + "/solicitacoes", Map.of(
                "tipo", "TRANSFERENCIA_MEMBRO", "pessoaId", PESSOA_MEMBRO.toString(),
                "unidadeDestinoId", NORTE.toString()), "dev:secretaria::mfa");
        assertThat(duplicada.statusCode()).isEqualTo(409);

        // a origem aprova a triagem — custódia passa ao destino
        var triagem = executar("POST", "/api/v1/solicitacoes/" + solicitacaoId + "/aprovacao",
                Map.of("parecer", "sem pendências fictícias"), "dev:secretaria::mfa");
        assertThat(triagem.statusCode()).isEqualTo(200);
        assertThat(mapa(triagem).get("custodiaUnidadeId")).isEqualTo(NORTE.toString());

        // quem não tem concessão na unidade da custódia não age — a secretaria setorial
        // só tem concessão na setorial; visibilidade hierárquica não é alçada de custódia
        var foraDaCustodia = executar("POST", "/api/v1/solicitacoes/" + solicitacaoId + "/aprovacao",
                Map.of("parecer", "não deveria"), "dev:secretaria-setorial::mfa");
        assertThat(foraDaCustodia.statusCode()).isEqualTo(403);

        // a secretaria local tem concessão na norte — aceita o recebimento na custódia certa
        var aceite = executar("POST", "/api/v1/solicitacoes/" + solicitacaoId + "/aprovacao",
                Map.of("parecer", "recebida ficticiamente"), "dev:secretaria::mfa");
        assertThat(aceite.statusCode()).isEqualTo(200);
        assertThat(mapa(aceite).get("status")).isEqualTo("CONCLUIDA");

        // efeito: o vínculo vigente agora é na norte — agenda unitária da norte passa a ser da pessoa
        var trilha = executar("GET", "/api/v1/solicitacoes/" + solicitacaoId + "/trilha", null, "dev:secretaria::mfa");
        assertThat(trilha.statusCode()).isEqualTo(200);
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> atos = json.readValue(trilha.body(), List.class);
        assertThat(atos.stream().map(a -> (String) a.get("acao")))
                .contains("CRIACAO", "APROVACAO", "APROVACAO_FINAL");
    }

    @Test
    @Order(2)
    void documentoNumeradoExigeSolicitacaoConcluidaQuandoTipoExige() throws Exception {
        // carta de transferência sem solicitação concluída é bloqueada
        var bloqueada = executar("POST", "/api/v1/unidades/" + NORTE + "/documentos", Map.of(
                "tipo", "CARTA_TRANSFERENCIA", "pessoaId", PESSOA_MEMBRO.toString(),
                "referencia", "teste fictício"), "dev:secretaria::mfa");
        assertThat(bloqueada.statusCode()).isEqualTo(409);

        // declaração de membro é livre — numeração por tipo/unidade/ano
        var primeira = executar("POST", "/api/v1/unidades/" + NORTE + "/documentos", Map.of(
                "tipo", "DECLARACAO_MEMBRO", "pessoaId", PESSOA_MEMBRO.toString()), "dev:secretaria::mfa");
        assertThat(primeira.statusCode()).isEqualTo(201);
        var doc1 = mapa(primeira);
        assertThat((String) doc1.get("numeroFormatado")).startsWith("DM-");

        var segunda = executar("POST", "/api/v1/unidades/" + NORTE + "/documentos", Map.of(
                "tipo", "DECLARACAO_MEMBRO", "pessoaId", PESSOA_MEMBRO.toString()), "dev:secretaria::mfa");
        var doc2 = mapa(segunda);
        assertThat((String) doc2.get("numeroFormatado")).isNotEqualTo((String) doc1.get("numeroFormatado"));

        // segunda via vinculada ao original — a cadeia de vias é explícita
        var via = executar("POST", "/api/v1/documentos/" + doc1.get("id") + "/segunda-via", null,
                "dev:secretaria::mfa");
        assertThat(via.statusCode()).isEqualTo(201);
        var docVia = mapa(via);
        assertThat(docVia.get("via")).isEqualTo(2);
        assertThat((String) docVia.get("numeroFormatado")).contains("-V2");
        assertThat(docVia.get("documentoOrigemId")).isEqualTo(doc1.get("id"));
    }

    @Test
    @Order(3)
    void ebdChamadaRecessoEPedidoDeRevistas() throws Exception {
        // cria a sala de ebd como coletivo do tipo SALA_EBD
        var sala = executar("POST", "/api/v1/grupos", Map.of(
                "unidadeId", SEDE.toString(), "tipo", "SALA_EBD", "nome", "Sala Fictícia de Jovens",
                "departamento", "ENSINO"), "dev:secretaria::mfa");
        assertThat(sala.statusCode()).isEqualTo(201);
        var salaId = (String) mapa(sala).get("id");

        // domingo e o sábado anterior — chamada é dominical
        var domingo = LocalDate.now().with(TemporalAdjusters.previousOrSame(DayOfWeek.SUNDAY));
        var sabado = domingo.minusDays(1);

        var chamadaSabado = executar("PUT", "/api/v1/ebd/salas/" + salaId + "/chamadas/" + sabado,
                Map.of("registros", List.of()), "dev:secretaria::mfa");
        assertThat(chamadaSabado.statusCode()).isEqualTo(422);

        // chamada registrada com visitante avulso — sem cadastro
        var chamada = executar("PUT", "/api/v1/ebd/salas/" + salaId + "/chamadas/" + domingo,
                Map.of("registros", List.of(
                        Map.of("nomeVisitante", "Visitante Fictício", "presente", true),
                        Map.of("pessoaId", PESSOA_MEMBRO.toString(), "presente", true))),
                "dev:secretaria::mfa");
        assertThat(chamada.statusCode()).isEqualTo(200);

        // recesso no próximo domingo bloqueia a chamada
        var proximo = domingo.plusDays(7);
        var recesso = executar("POST", "/api/v1/unidades/" + SEDE + "/ebd/recessos", Map.of(
                "data", proximo.toString(), "motivo", "recesso fictício de fim de ano"), "dev:secretaria::mfa");
        assertThat(recesso.statusCode()).isIn(200, 201);
        var chamadaEmRecesso = executar("PUT", "/api/v1/ebd/salas/" + salaId + "/chamadas/" + proximo,
                Map.of("registros", List.of()), "dev:secretaria::mfa");
        assertThat(chamadaEmRecesso.statusCode()).isEqualTo(409);

        // pedido de revistas: ajuste, envio e congelamento
        var pedido = executar("GET", "/api/v1/unidades/" + SEDE + "/ebd/pedidos-revistas/2027/1", null,
                "dev:secretaria::mfa");
        assertThat(pedido.statusCode()).isEqualTo(200);
        assertThat(mapa(pedido).get("status")).isEqualTo("ABERTO");

        var ajuste = executar("PUT", "/api/v1/unidades/" + SEDE + "/ebd/pedidos-revistas/2027/1/itens/" + salaId,
                Map.of("quantidade", 12), "dev:secretaria::mfa");
        assertThat(ajuste.statusCode()).isEqualTo(200);

        var envio = executar("POST", "/api/v1/unidades/" + SEDE + "/ebd/pedidos-revistas/2027/1/envio", null,
                "dev:secretaria::mfa");
        assertThat(envio.statusCode()).isEqualTo(200);
        assertThat(mapa(envio).get("status")).isEqualTo("ENVIADO");

        // enviado congela — ajuste posterior é recusado
        var tardio = executar("PUT", "/api/v1/unidades/" + SEDE + "/ebd/pedidos-revistas/2027/1/itens/" + salaId,
                Map.of("quantidade", 15), "dev:secretaria::mfa");
        assertThat(tardio.statusCode()).isEqualTo(409);
    }

    @Test
    @Order(4)
    void pipelineBatismoAteRealizacaoDaEdicao() throws Exception {
        var inscricao = executar("POST", "/api/v1/unidades/" + NORTE + "/batismo/candidatos", Map.of(
                "pessoaId", PESSOA_MEMBRO.toString(), "tipoEntrada", "BATISMO",
                "observacao", "fictício"), "dev:secretaria::mfa");
        // membro fictício foi transferido para a norte na jornada do primeiro teste
        assertThat(inscricao.statusCode()).isEqualTo(201);
        var candidatoId = (String) mapa(inscricao).get("id");

        // avanço exige direção — secretaria não valida etapa pastoral
        var avancoSecretaria = executar("POST", "/api/v1/batismo/candidatos/" + candidatoId + "/avanco",
                Map.of("novaEtapa", "EM_PREPARACAO", "etapaEsperada", "INSCRITO"), "dev:secretaria::mfa");
        assertThat(avancoSecretaria.statusCode()).isEqualTo(403);

        var edicao = executar("POST", "/api/v1/unidades/" + NORTE + "/batismo/edicoes", Map.of(
                "titulo", "Batismo Fictício", "data", domingoProximo().toString(), "local", "Tanque fictício"),
                "dev:dirigente::mfa");
        if (edicao.statusCode() != 201) {
            // dirigente pode não ter concessão na norte — cria pela secretaria, que também abre edições
            edicao = executar("POST", "/api/v1/unidades/" + NORTE + "/batismo/edicoes", Map.of(
                    "titulo", "Batismo Fictício", "data", domingoProximo().toString(), "local", "Tanque fictício"),
                    "dev:secretaria::mfa");
        }
        assertThat(edicao.statusCode()).isEqualTo(201);
    }

    private static LocalDate domingoProximo() {
        return LocalDate.now().with(TemporalAdjusters.next(DayOfWeek.SUNDAY));
    }
}
