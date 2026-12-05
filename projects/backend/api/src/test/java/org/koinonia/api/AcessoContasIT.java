package org.koinonia.api;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.koinonia.identidade.internal.infra.DevIdentityProviderAdapter;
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
 * SPEC-F02 ponta a ponta: pré-habilitação por CPF, código presencial, ativação,
 * delegação hierárquica e ciclo de vida de concessões. CPFs são sequências
 * matematicamente válidas, sem referência a pessoas reais.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class AcessoContasIT {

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
    private static final UUID SUL = UUID.fromString("00000000-0000-0000-0000-000000000103");
    private static final UUID SETORIAL = UUID.fromString("00000000-0000-0000-0000-000000000104");

    private static final String CPF_MEMBRO = "52998224725";
    private static final String CPF_NORTE = "11144477735";
    private static final String CPF_FORA_ESCOPO = "39053344705";

    @LocalServerPort
    int porta;

    @org.springframework.beans.factory.annotation.Autowired
    DevIdentityProviderAdapter provedorDev;

    static final ObjectMapper json = new ObjectMapper();
    static final HttpClient http = HttpClient.newHttpClient();

    static UUID contaMembro;
    static UUID contaNorte;
    static String codigo;
    static String tokenAtivado;
    static UUID concessaoLider;
    static UUID concessaoSecretaria;
    static String codigoRecuperacao;

    record Resp(int status, Map<String, Object> corpo) {
    }

    @SuppressWarnings("unchecked")
    private Resp chamar(String metodo, String caminho, Object corpo, String token) throws Exception {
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
    void secretariaLocalPreHabilitaMembroDaPropriaIgreja() throws Exception {
        Resp resposta = chamar("POST", "/api/v1/unidades/" + SEDE + "/pre-habilitacoes", Map.of(
                "cpf", CPF_MEMBRO,
                "nome", "Rafael Ativação Fictício",
                "categoria", "MEMBRO",
                "inicioVigencia", LocalDate.now().toString(),
                "email", "rafael.ativacao@exemplo.test"), "dev:secretaria::mfa");

        assertThat(resposta.status()).isEqualTo(201);
        contaMembro = UUID.fromString((String) resposta.corpo().get("contaId"));
        assertThat(resposta.corpo().get("situacaoConta")).isEqualTo("PENDENTE_ATIVACAO");
    }

    @Test
    @Order(2)
    void secretariaLocalNaoPreHabilitaForaDoEscopo() throws Exception {
        Resp resposta = chamar("POST", "/api/v1/unidades/" + SUL + "/pre-habilitacoes", Map.of(
                "cpf", CPF_FORA_ESCOPO,
                "nome", "Tentativa Fora Escopo Fictícia",
                "categoria", "MEMBRO",
                "inicioVigencia", LocalDate.now().toString()), "dev:secretaria::mfa");
        assertThat(resposta.status()).isEqualTo(403);
    }

    @Test
    @Order(3)
    void secretariaComAbrangenciaSetorialPreHabilitaEmIgrejaSubordinada() throws Exception {
        Resp resposta = chamar("POST", "/api/v1/unidades/" + NORTE + "/pre-habilitacoes", Map.of(
                "cpf", CPF_NORTE,
                "nome", "Beatriz Norte Fictícia",
                "categoria", "MEMBRO",
                "inicioVigencia", LocalDate.now().toString()), "dev:secretaria-setorial::mfa");

        assertThat(resposta.status()).isEqualTo(201);
        contaNorte = UUID.fromString((String) resposta.corpo().get("contaId"));
    }

    @Test
    @Order(4)
    void emissaoDeCodigoExigeMfa() throws Exception {
        assertThat(chamar("POST", "/api/v1/contas/" + contaMembro + "/codigos-ativacao", null, "dev:secretaria")
                .status()).isEqualTo(403);

        Resp resposta = chamar("POST", "/api/v1/contas/" + contaMembro + "/codigos-ativacao", null,
                "dev:secretaria::mfa");
        assertThat(resposta.status()).isEqualTo(201);
        String primeiroCodigo = (String) resposta.corpo().get("codigo");
        assertThat(primeiroCodigo).hasSize(8);

        Resp reemissao = chamar("POST", "/api/v1/contas/" + contaMembro + "/codigos-ativacao", null,
                "dev:secretaria::mfa");
        assertThat(reemissao.status()).isEqualTo(201);
        codigo = (String) reemissao.corpo().get("codigo");
        assertThat(codigo).hasSize(8).isNotEqualTo(primeiroCodigo);

        Resp codigoInvalidado = chamar("POST", "/api/v1/publico/ativacoes", Map.of(
                "cpf", CPF_MEMBRO, "codigo", primeiroCodigo), null);
        assertThat(codigoInvalidado.status()).isEqualTo(401);
    }

    @Test
    @Order(5)
    void ativacaoConsomeCodigoUmaUnicaVez() throws Exception {
        Resp errada = chamar("POST", "/api/v1/publico/ativacoes", Map.of(
                "cpf", CPF_NORTE, "codigo", codigo), null);
        assertThat(errada.status()).isEqualTo(401);

        Resp ativacao = chamar("POST", "/api/v1/publico/ativacoes", Map.of(
                "cpf", CPF_MEMBRO, "codigo", codigo), null);
        assertThat(ativacao.status()).isEqualTo(201);
        tokenAtivado = (String) ativacao.corpo().get("credencialPrimeiroAcesso");
        assertThat(ativacao.corpo().get("tipoCredencial")).isEqualTo("BEARER_DEV");
        assertThat(tokenAtivado).startsWith("dev:");

        Resp capabilities = chamar("GET", "/api/v1/me/capabilities", null, tokenAtivado);
        assertThat(capabilities.status()).isEqualTo(200);
        assertThat(capabilities.corpo().get("contaId")).isEqualTo(contaMembro.toString());

        Resp repetida = chamar("POST", "/api/v1/publico/ativacoes", Map.of(
                "cpf", CPF_MEMBRO, "codigo", codigo), null);
        assertThat(repetida.status()).isEqualTo(401);
    }

    @Test
    @Order(6)
    void concessaoExigeMfaESecretariaPodeConcederLiderLocal() throws Exception {
        var corpo = Map.of(
                "papel", "LIDER",
                "unidadeId", SEDE.toString(),
                "abrangencia", "SOMENTE_UNIDADE",
                "inicioVigencia", LocalDate.now().toString());
        assertThat(chamar("POST", "/api/v1/contas/" + contaMembro + "/concessoes", corpo, "dev:secretaria")
                .status()).isEqualTo(403);

        Resp concedida = chamar("POST", "/api/v1/contas/" + contaMembro + "/concessoes", corpo,
                "dev:secretaria::mfa");
        assertThat(concedida.status()).isEqualTo(201);
        concessaoLider = UUID.fromString((String) concedida.corpo().get("id"));

        Resp capabilities = chamar("GET", "/api/v1/me/capabilities", null, tokenAtivado);
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> concessoes = (List<Map<String, Object>>) capabilities.corpo().get("concessoes");
        assertThat(concessoes).anyMatch(c -> "LIDER".equals(c.get("papel"))
                && SEDE.toString().equals(c.get("unidadeId"))
                && "SOMENTE_UNIDADE".equals(c.get("abrangencia")));
    }

    @Test
    @Order(7)
    void secretariaLocalNaoConcedeSecretariaMasDirigenteLocalConcede() throws Exception {
        var corpo = Map.of(
                "papel", "SECRETARIA",
                "unidadeId", NORTE.toString(),
                "abrangencia", "SOMENTE_UNIDADE",
                "inicioVigencia", LocalDate.now().toString());

        assertThat(chamar("POST", "/api/v1/contas/" + contaNorte + "/concessoes", corpo, "dev:secretaria::mfa")
                .status()).isEqualTo(403);

        Resp dirigente = chamar("POST", "/api/v1/contas/" + contaNorte + "/concessoes", corpo,
                "dev:dirigente::mfa");
        assertThat(dirigente.status()).isEqualTo(201);
        concessaoSecretaria = UUID.fromString((String) dirigente.corpo().get("id"));
    }

    @Test
    @Order(8)
    void somenteAdministracaoConcedeSecretariaComAbrangenciaSetorial() throws Exception {
        var corpo = Map.of(
                "papel", "SECRETARIA",
                "unidadeId", SETORIAL.toString(),
                "abrangencia", "UNIDADE_E_SUBORDINADAS",
                "inicioVigencia", LocalDate.now().toString());

        assertThat(chamar("POST", "/api/v1/contas/" + contaNorte + "/concessoes", corpo,
                "dev:secretaria-setorial::mfa").status()).isEqualTo(403);
        assertThat(chamar("POST", "/api/v1/contas/" + contaNorte + "/concessoes", corpo,
                "dev:administracao::mfa").status()).isEqualTo(201);
    }

    @Test
    @Order(9)
    void revogacaoRemoveConcessaoVigente() throws Exception {
        Resp revogada = chamar("POST", "/api/v1/concessoes/" + concessaoLider + "/revogacao", null,
                "dev:secretaria::mfa");
        assertThat(revogada.status()).isEqualTo(200);

        Resp capabilities = chamar("GET", "/api/v1/me/capabilities", null, tokenAtivado);
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> concessoes = (List<Map<String, Object>>) capabilities.corpo().get("concessoes");
        assertThat(concessoes).noneMatch(c -> concessaoLider.toString().equals(c.get("id")));
    }
    @Test
    @Order(10)
    void preHabilitacaoRepetidaComMesmoCpfConciliaSemDuplicar() throws Exception {
        Resp resposta = chamar("POST", "/api/v1/unidades/" + NORTE + "/pre-habilitacoes", Map.of(
                "cpf", CPF_NORTE,
                "nome", "Nome Ignorado Fictício",
                "categoria", "MEMBRO",
                "inicioVigencia", LocalDate.now().toString()), "dev:secretaria-setorial::mfa");

        assertThat(resposta.status()).isEqualTo(201);
        assertThat(resposta.corpo().get("contaId")).isEqualTo(contaNorte.toString());
        assertThat(resposta.corpo().get("pessoaConciliada")).isEqualTo(true);
    }

    @Test
    @Order(11)
    void identidadeExternaValidaSemContaHabilitadaNaoAutoProvisiona() throws Exception {
        Resp resposta = chamar("GET", "/api/v1/me/capabilities", null, "dev:identidade-solicitante");
        assertThat(resposta.status()).isEqualTo(403);
    }

    @Test
    @Order(12)
    void contaAtivaEmiteCodigoDeRecuperacao() throws Exception {
        // membro já ativado (ordem 5): a mesma emissão agora produz código de RECUPERAÇÃO
        Resp emissao = chamar("POST", "/api/v1/contas/" + contaMembro + "/codigos-ativacao", null,
                "dev:secretaria::mfa");
        assertThat(emissao.status()).isEqualTo(201);
        codigoRecuperacao = (String) emissao.corpo().get("codigo");
        assertThat(codigoRecuperacao).isNotBlank();
    }

    @Test
    @Order(13)
    void recuperacaoRevogaSessoesEEmiteNovaCredencial() throws Exception {
        Resp recuperacao = chamar("POST", "/api/v1/publico/ativacoes", Map.of(
                "cpf", CPF_MEMBRO, "codigo", codigoRecuperacao), null);
        assertThat(recuperacao.status()).isEqualTo(201);
        assertThat(recuperacao.corpo().get("tipoCredencial")).isEqualTo("BEARER_DEV");

        // a revogação de sessões foi chamada para o uid da conta — o aparelho perdido morre
        assertThat(provedorDev.revogacaoRegistrada("koinonia-dev", contaMembro.toString())).isTrue();

        // a conta segue ativa e autenticável normalmente
        Resp capabilities = chamar("GET", "/api/v1/me/capabilities", null, tokenAtivado);
        assertThat(capabilities.status()).isEqualTo(200);
    }

    @Test
    @Order(14)
    void suspensaoRevogaSessoesEBloqueiaLoginImediatamente() throws Exception {
        Resp suspensao = chamar("POST", "/api/v1/contas/" + contaMembro + "/suspensao", null,
                "dev:secretaria::mfa");
        assertThat(suspensao.status()).isEqualTo(200);
        assertThat(suspensao.corpo().get("situacao")).isEqualTo("SUSPENSA");

        // mesmo com bearer tecnicamente válido, a conta suspensa não autentica
        Resp bloqueado = chamar("GET", "/api/v1/me/capabilities", null, tokenAtivado);
        assertThat(bloqueado.status()).isEqualTo(403);
        @SuppressWarnings("unchecked")
        Map<String, Object> erro = (Map<String, Object>) bloqueado.corpo().get("erro");
        assertThat(erro.get("codigo")).isEqualTo("CONTA_INATIVA");
    }

    @Test
    @Order(15)
    void contaSuspensaNaoEmiteCodigoDeRecuperacao() throws Exception {
        Resp emissao = chamar("POST", "/api/v1/contas/" + contaMembro + "/codigos-ativacao", null,
                "dev:secretaria::mfa");
        assertThat(emissao.status()).isEqualTo(409);
        @SuppressWarnings("unchecked")
        Map<String, Object> erro = (Map<String, Object>) emissao.corpo().get("erro");
        assertThat(erro.get("codigo")).isEqualTo("SITUACAO_CONTA_INVALIDA");
    }

    @Test
    @Order(16)
    void reativacaoDevolveAcesso() throws Exception {
        Resp reativacao = chamar("POST", "/api/v1/contas/" + contaMembro + "/reativacao", null,
                "dev:secretaria::mfa");
        assertThat(reativacao.status()).isEqualTo(200);
        assertThat(reativacao.corpo().get("situacao")).isEqualTo("ATIVA");

        Resp capabilities = chamar("GET", "/api/v1/me/capabilities", null, tokenAtivado);
        assertThat(capabilities.status()).isEqualTo(200);
    }

    @Test
    @Order(17)
    void operadorNaoPodeSuspenderPropriaConta() throws Exception {
        Resp eu = chamar("GET", "/api/v1/me/capabilities", null, "dev:secretaria::mfa");
        String minhaConta = (String) eu.corpo().get("contaId");

        Resp suspensao = chamar("POST", "/api/v1/contas/" + minhaConta + "/suspensao", null,
                "dev:secretaria::mfa");
        assertThat(suspensao.status()).isEqualTo(403);
    }

    @Test
    @Order(18)
    void encerramentoEhDefinitivoEBloqueiaReativacao() throws Exception {
        Resp encerramento = chamar("POST", "/api/v1/contas/" + contaMembro + "/encerramento", null,
                "dev:secretaria::mfa");
        assertThat(encerramento.status()).isEqualTo(200);
        assertThat(encerramento.corpo().get("situacao")).isEqualTo("ENCERRADA");

        Resp bloqueado = chamar("GET", "/api/v1/me/capabilities", null, tokenAtivado);
        assertThat(bloqueado.status()).isEqualTo(403);

        Resp reativacao = chamar("POST", "/api/v1/contas/" + contaMembro + "/reativacao", null,
                "dev:secretaria::mfa");
        assertThat(reativacao.status()).isEqualTo(409);
    }
}
