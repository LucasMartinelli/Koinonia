package org.koinonia.api;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.koinonia.nucleocomum.internal.domain.JobRepository;
import org.koinonia.pessoas.internal.domain.PessoaRepository;
import org.koinonia.pessoas.internal.domain.VinculoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

/**
 * Fase 2 ponta a ponta: família e responsáveis legais, transferência atômica entre
 * unidades (vínculo+auditoria+job na mesma transação) e o ciclo completo de
 * importação — análise com prévia, homônimos sem fusão, execução idempotente e
 * reversão que preserva alterações legítimas posteriores.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class Fase2CadastroImportacaoIT {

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
    private static final UUID MEMBRO_PESSOA = UUID.fromString("00000000-0000-0000-0000-000000000303");

    @LocalServerPort
    int porta;

    @Autowired
    JobRepository jobRepository;

    @Autowired
    PessoaRepository pessoaRepository;

    @Autowired
    VinculoRepository vinculoRepository;

    static final ObjectMapper json = new ObjectMapper();
    static final HttpClient http = HttpClient.newHttpClient();

    static UUID pessoaImportadaId;
    static UUID loteId;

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
            }
        }
        return new Resp(resposta.statusCode(), mapa);
    }

    @Test
    @Order(1)
    void familiaComMembrosEResponsavelLegal() throws Exception {
        // família da Carla (fixture membro) com a pessoa que será criada
        Resp criada = chamar("POST", "/api/v1/pessoas", Map.of(
                "unidadeId", SEDE.toString(), "nome", "Filho Menor Fictício",
                "categoria", "MEMBRO", "inicioVigencia", "2024-01-15",
                "dataNascimento", "2015-05-20"), "dev:secretaria::mfa");
        assertThat(criada.status()).isEqualTo(201);
        UUID filhoId = UUID.fromString((String) criada.corpo().get("id"));

        Resp familia = chamar("POST", "/api/v1/familias", Map.of(
                "unidadeId", SEDE.toString(), "nome", "Família Fictícia de Carla",
                "membros", List.of(
                        Map.of("pessoaId", MEMBRO_PESSOA.toString(), "papel", "RESPONSAVEL"),
                        Map.of("pessoaId", filhoId.toString(), "papel", "DEPENDENTE"))), "dev:secretaria::mfa");
        assertThat(familia.status()).isEqualTo(201);
        assertThat(((Number) familia.corpo().get("totalMembros")).intValue()).isEqualTo(2);

        // responsável legal: membro responde pelo filho menor — sem gerar acesso
        Resp responsavel = chamar("POST", "/api/v1/pessoas/" + filhoId + "/responsaveis", Map.of(
                "responsavelId", MEMBRO_PESSOA.toString(), "tipo", "MAE",
                "inicioVigencia", "2024-01-15"), "dev:secretaria::mfa");
        assertThat(responsavel.status()).isEqualTo(201);

        // família e guarda não criam concessão: o membro continua sem acesso de gestão
        Resp proibido = chamar("POST", "/api/v1/pessoas", Map.of(
                "unidadeId", SEDE.toString(), "nome", "Tentativa Fictícia",
                "categoria", "MEMBRO", "inicioVigencia", "2024-01-15"), "dev:membro");
        assertThat(proibido.status()).isEqualTo(403);
    }

    @Test
    @Order(2)
    void transferenciaAtomicaEntreUnidades() throws Exception {
        long jobsAntes = jobRepository.findAll().stream()
                .filter(j -> j.getTipo().equals("NOTIFICAR_TRANSFERENCIA_PESSOA")).count();

        Resp transferencia = chamar("POST", "/api/v1/pessoas/" + MEMBRO_PESSOA + "/transferencias", Map.of(
                "unidadeOrigemId", SEDE.toString(), "unidadeDestinoId", NORTE.toString(),
                "categoria", "MEMBRO", "inicioVigencia", "2024-06-01"), "dev:secretaria::mfa");
        assertThat(transferencia.status()).isEqualTo(201);

        // vínculo de origem encerrado, novo vínculo vigente no destino — atomicamente
        var vinculos = vinculoRepository.findByPessoaId(MEMBRO_PESSOA);
        var origem = vinculos.stream().filter(v -> v.getUnidadeId().equals(SEDE)).findFirst().orElseThrow();
        var destino = vinculos.stream().filter(v -> v.getUnidadeId().equals(NORTE)).findFirst().orElseThrow();
        assertThat(origem.getSituacao()).isEqualTo("ENCERRADO");
        assertThat(destino.getSituacao()).isEqualTo("ATIVO");

        // jobs de notificação agendados na mesma transação para as secretarias
        long jobsDepois = jobRepository.findAll().stream()
                .filter(j -> j.getTipo().equals("NOTIFICAR_TRANSFERENCIA_PESSOA")).count();
        assertThat(jobsDepois).isGreaterThan(jobsAntes);

        // transferência sem vínculo vigente na origem é conflito — estado consistente
        Resp repetida = chamar("POST", "/api/v1/pessoas/" + MEMBRO_PESSOA + "/transferencias", Map.of(
                "unidadeOrigemId", SEDE.toString(), "unidadeDestinoId", NORTE.toString(),
                "categoria", "MEMBRO", "inicioVigencia", "2024-07-01"), "dev:secretaria::mfa");
        assertThat(repetida.status()).isEqualTo(409);
    }

    @Test
    @Order(3)
    void importacaoCicloCompletoComReversao() throws Exception {
        // CSV fictício: 2 válidas, 1 inválida (sem nome), 1 homônimo de Carla
        String csv = "id_origem,nome,data_nascimento,email,telefone,bairro\n"
                + "ext-001,Helena Importada Fictícia,12/03/1988,helena@exemplo.test,,Centro\n"
                + "ext-002,Igor Importado Fictício,1985-07-04,,,\n"
                + "ext-003,,01/01/1990,,,\n"
                + "ext-004,Carla Membro Fictícia,08/11/1995,,,\n";

        var client = RestClient.create();
        var partes = new LinkedMultiValueMap<String, Object>();
        partes.add("arquivo", new ByteArrayResource(csv.getBytes(StandardCharsets.UTF_8)) {
            @Override
            public String getFilename() {
                return "pessoas-ficticias.csv";
            }
        });
        partes.add("categoriaVinculo", "MEMBRO");

        var envio = client.post()
                .uri("http://localhost:" + porta + "/api/v1/unidades/" + SEDE + "/importacoes/pessoas")
                .header("Authorization", "Bearer dev:secretaria::mfa")
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(partes)
                .retrieve()
                .toEntity(Map.class);
        assertThat(envio.getStatusCode().value()).isEqualTo(201);
        Map<String, Object> lote = envio.getBody();
        loteId = UUID.fromString((String) lote.get("id"));
        assertThat(lote.get("status")).isEqualTo("ANALISADO");
        assertThat(((Number) lote.get("linhasValidas")).intValue()).isEqualTo(2);
        assertThat(((Number) lote.get("linhasInvalidas")).intValue()).isEqualTo(1);
        assertThat(((Number) lote.get("linhasDuplicadas")).intValue()).isEqualTo(1);

        // execução sem aprovação é conflito — a máquina de estados protege o fluxo
        Resp execucaoPrecoce = chamar("POST", "/api/v1/importacoes/" + loteId + "/executar", null, "dev:secretaria::mfa");
        assertThat(execucaoPrecoce.status()).isEqualTo(409);

        // aprovação e execução — homônimo NÃO é importado (decisão humana pendente)
        assertThat(chamar("POST", "/api/v1/importacoes/" + loteId + "/aprovar", null, "dev:secretaria::mfa").status())
                .isEqualTo(200);
        Resp executado = chamar("POST", "/api/v1/importacoes/" + loteId + "/executar", null, "dev:secretaria::mfa");
        assertThat(executado.status()).isEqualTo(200);
        assertThat(((Number) executado.corpo().get("linhasImportadas")).intValue()).isEqualTo(2);

        // idempotência de reprocessamento: novo lote com as mesmas chaves não duplica
        var partes2 = new LinkedMultiValueMap<String, Object>();
        partes2.add("arquivo", new ByteArrayResource(csv.getBytes(StandardCharsets.UTF_8)) {
            @Override
            public String getFilename() {
                return "pessoas-ficticias.csv";
            }
        });
        partes2.add("categoriaVinculo", "MEMBRO");
        var reenvio = client.post()
                .uri("http://localhost:" + porta + "/api/v1/unidades/" + SEDE + "/importacoes/pessoas")
                .header("Authorization", "Bearer dev:secretaria::mfa")
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(partes2)
                .retrieve().toEntity(Map.class);
        assertThat(((Number) reenvio.getBody().get("linhasValidas")).intValue())
                .as("chaves já existentes não voltam como válidas").isEqualTo(0);

        // alteração legítima posterior: edito uma das importadas ANTES de reverter
        var helena = pessoaRepository.findByIdentificadorExterno("importacao:" + SEDE + ":ext-001").orElseThrow();
        pessoaImportadaId = helena.getId();
        helena.atualizar(helena.getNome(), helena.getDataNascimento(), helena.getEmail(), "11999990000",
                null, null, null, null, null);
        pessoaRepository.saveAndFlush(helena);

        // reversão: Igor é removido, Helena é preservada por alteração legítima
        Resp reversao = chamar("POST", "/api/v1/importacoes/" + loteId + "/reverter", null, "dev:secretaria::mfa");
        assertThat(reversao.status()).isEqualTo(200);
        assertThat(((Number) reversao.corpo().get("revertidas")).intValue()).isEqualTo(1);
        assertThat(((Number) reversao.corpo().get("preservadas")).intValue()).isEqualTo(1);

        assertThat(pessoaRepository.findByIdentificadorExterno("importacao:" + SEDE + ":ext-002")).isEmpty();
        assertThat(pessoaRepository.findByIdentificadorExterno("importacao:" + SEDE + ":ext-001")).isPresent();
    }
}
