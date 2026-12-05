package org.koinonia.importacao.internal.app;

import tools.jackson.databind.ObjectMapper;
import java.io.StringReader;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.Papel;
import org.koinonia.importacao.internal.domain.ImportacaoLinha;
import org.koinonia.importacao.internal.domain.ImportacaoLinhaRepository;
import org.koinonia.importacao.internal.domain.ImportacaoLote;
import org.koinonia.importacao.internal.domain.ImportacaoLoteRepository;
import org.koinonia.nucleocomum.api.ArquivoStoragePort;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.koinonia.pessoas.api.PessoasImportacaoOperacoes;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Importação assistida de pessoas: upload -> análise com prévia -> aprovação ->
 * execução idempotente -> reversão que preserva alterações legítimas posteriores.
 * Homônimos são sinalizados como candidatos a duplicado — nunca há fusão automática.
 */
@Service
@Transactional
public class ImportacaoApplicationService {

    private static final DateTimeFormatter DATA_BR = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter DATA_ISO = DateTimeFormatter.ISO_LOCAL_DATE;

    /** Limites de recurso do upload: memória, disco e banco não são função do payload do operador. */
    static final int MAX_BYTES = 2 * 1024 * 1024;
    static final int MAX_LINHAS = 5_000;
    static final int MAX_COLUNAS = 50;
    static final int MAX_CARACTERES_CAMPO = 500;

    /**
     * Whitelist de colunas persistidas: só o que o importador consome vira dados de linha.
     * Colunas arbitrárias do CSV (anotações, documentos, dados sensíveis improvisados
     * na planilha) são descartadas na análise — nunca repousam em jsonb nem no storage.
     */
    static final java.util.Set<String> COLUNAS_PERSISTIDAS = java.util.Set.of(
            "nome", "data_nascimento", "email", "telefone", "endereco", "bairro", "cidade", "uf", "cep", "id_origem");

    private final ImportacaoLoteRepository loteRepository;
    private final ImportacaoLinhaRepository linhaRepository;
    private final PessoasImportacaoOperacoes pessoas;
    private final ArquivoStoragePort storage;
    private final EstruturaOperacoes estrutura;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;
    private final ObjectMapper objectMapper;

    public ImportacaoApplicationService(ImportacaoLoteRepository loteRepository,
                                        ImportacaoLinhaRepository linhaRepository,
                                        PessoasImportacaoOperacoes pessoas,
                                        ArquivoStoragePort storage, EstruturaOperacoes estrutura,
                                        Autorizacao autorizacao, Auditoria auditoria, ObjectMapper objectMapper) {
        this.loteRepository = loteRepository;
        this.linhaRepository = linhaRepository;
        this.pessoas = pessoas;
        this.storage = storage;
        this.estrutura = estrutura;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
        this.objectMapper = objectMapper;
    }

    /**
     * Recebe o CSV, guarda o arquivo e executa a análise: validação por campo,
     * sinalização de homônimos e de chaves já existentes. Retorna o lote com a prévia.
     */
    public ImportacaoLote enviarEAnalisar(UUID unidadeId, String nomeArquivo, byte[] conteudoCsv,
                                          String categoriaVinculo) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO);
        var unidade = estrutura.consultarUnidade(unidadeId);
        var conta = autorizacao.contaAtual();

        if (conteudoCsv == null || conteudoCsv.length == 0) {
            throw ErroDominio.validacao("arquivo", "arquivo CSV é obrigatório");
        }
        if (conteudoCsv.length > MAX_BYTES) {
            throw ErroDominio.validacao("arquivo", "arquivo excede o limite de 2 MB — divida a importação em lotes menores");
        }

        int total = 0, validas = 0, invalidas = 0, duplicadas = 0;
        try {
            String csv = new String(conteudoCsv, StandardCharsets.UTF_8);
            CSVParser parser = CSVFormat.DEFAULT.builder()
                    .setHeader().setSkipHeaderRecord(true).setTrim(true).build()
                    .parse(new StringReader(csv));

            // primeiro passe: parse e validação de campos, sem tocar o banco por linha
            record LinhaCsv(int numero, Map<String, String> dados, String chaveOrigem, Map<String, String> erros) {
            }
            List<LinhaCsv> linhasCsv = new ArrayList<>();
            for (CSVRecord registro : parser) {
                total++;
                if (total > MAX_LINHAS) {
                    throw ErroDominio.validacao("arquivo",
                            "arquivo excede o limite de " + MAX_LINHAS + " linhas — divida a importação em lotes menores");
                }
                Map<String, String> dados = filtrarColunas(registro);
                linhasCsv.add(new LinhaCsv(total, dados, chaveDeOrigem(dados, total), validar(dados)));
            }

            // checagens de duplicidade em lote: uma consulta de chaves e uma de
            // homônimos para o arquivo inteiro — nunca um round trip por linha
            var identificadores = linhasCsv.stream().filter(l -> l.erros().isEmpty())
                    .map(l -> identificadorExterno(unidadeId, l.chaveOrigem())).toList();
            Map<String, UUID> chavesExistentes = pessoas.pessoaIdsPorIdentificadoresExternos(identificadores);
            var datasNascimento = linhasCsv.stream().filter(l -> l.erros().isEmpty())
                    .map(l -> parseData(l.dados().get("data_nascimento")))
                    .filter(java.util.Objects::nonNull).distinct().toList();
            var homonimos = pessoas.pessoasNascidasEm(datasNascimento).stream()
                    .map(n -> chaveHomonimo(n.nome(), n.dataNascimento()))
                    .collect(java.util.stream.Collectors.toSet());

            // arquivo e lote só persistem depois da análise íntegra: CSV inválido não
            // deixa arquivo órfão no storage nem dados brutos repousando no banco.
            // O que vai para o storage é a PROJEÇÃO whitelist — nunca o arquivo original:
            // a planilha do operador pode trazer colunas improvisadas com dados sensíveis
            // que não têm finalidade nenhuma no sistema (minimização LGPD em repouso)
            String storageKey = "importacoes/" + unidadeId + "/" + UUID.randomUUID() + ".csv";
            java.util.LinkedHashSet<String> colunasProjecao = new java.util.LinkedHashSet<>();
            linhasCsv.forEach(l -> colunasProjecao.addAll(l.dados().keySet()));
            StringBuilder projecao = new StringBuilder(String.join(",", colunasProjecao)).append('\n');
            for (LinhaCsv linhaCsv : linhasCsv) {
                List<String> valores = new ArrayList<>();
                for (String coluna : colunasProjecao) {
                    String valor = linhaCsv.dados().getOrDefault(coluna, "");
                    if (valor != null && (valor.contains(",") || valor.contains("\"") || valor.contains("\n"))) {
                        valor = "\"" + valor.replace("\"", "\"\"") + "\"";
                    }
                    valores.add(valor == null ? "" : valor);
                }
                projecao.append(String.join(",", valores)).append('\n');
            }
            storage.guardar(storageKey, projecao.toString().getBytes(StandardCharsets.UTF_8), "text/csv");

            ImportacaoLote lote = loteRepository.save(
                    new ImportacaoLote(unidadeId, storageKey, nomeArquivo == null ? "importacao.csv" : nomeArquivo,
                            categoriaVinculo, conta.contaId()));

            List<ImportacaoLinha> linhas = new ArrayList<>();
            for (LinhaCsv linhaCsv : linhasCsv) {
                ImportacaoLinha linha = new ImportacaoLinha(lote.getId(), linhaCsv.numero(), linhaCsv.chaveOrigem(),
                        objectMapper.writeValueAsString(linhaCsv.dados()));
                if (!linhaCsv.erros().isEmpty()) {
                    linha.marcarInvalida(objectMapper.writeValueAsString(linhaCsv.erros()));
                    invalidas++;
                } else if (chavesExistentes.containsKey(identificadorExterno(unidadeId, linhaCsv.chaveOrigem()))) {
                    linha.marcarExistente(null);
                } else if (homonimoExistente(linhaCsv.dados(), homonimos)) {
                    linha.marcarDuplicadoCandidato(objectMapper.writeValueAsString(
                            Map.of("aviso", "Já existe pessoa com mesmo nome e data de nascimento — homônimo não é fundido automaticamente")));
                    duplicadas++;
                } else {
                    validas++;
                }
                linhas.add(linha);
            }
            linhaRepository.saveAll(linhas);
            lote.marcarAnalisado(total, validas, invalidas, duplicadas);
            auditoria.registrar(conta.contaId(), new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                    "IMPORTACAO_ANALISADA", "importacao_lote", lote.getId(), ResultadoAuditoria.SUCESSO);
            return lote;
        } catch (ErroDominio e) {
            throw e;
        } catch (Exception e) {
            // motivo técnico do parse vai só para o log — o cliente recebe a orientação do catálogo
            throw ErroDominio.de(CodigoErro.CSV_INVALIDO, "falha de parse do CSV: " + e.getMessage());
        }
    }

    public ImportacaoLote aprovar(UUID loteId) {
        ImportacaoLote lote = buscarParaAtualizar(loteId);
        autorizacao.exigirPapel(lote.getUnidadeId(), Papel.SECRETARIA, Papel.ADMINISTRACAO);
        autorizacao.exigirSegundoFator();
        lote.aprovar();
        var unidade = estrutura.consultarUnidade(lote.getUnidadeId());
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), lote.getUnidadeId(), null),
                "IMPORTACAO_APROVADA", "importacao_lote", loteId, ResultadoAuditoria.SUCESSO);
        return lote;
    }

    /**
     * Execução idempotente em transação única: cria pessoa+vínculo para cada linha
     * válida cuja chave de origem ainda não exista — reprocessar nunca duplica.
     * Linhas DUPLICADO_CANDIDATO não são importadas: exigem decisão humana.
     */
    public ImportacaoLote executar(UUID loteId) {
        // lock de linha do lote: duas execuções concorrentes do MESMO lote se
        // serializam aqui; a corrida entre lotes DISTINTOS com a mesma chave é
        // coberta pela unicidade física de pessoa.identificador_externo (V012)
        ImportacaoLote lote = buscarParaAtualizar(loteId);
        autorizacao.exigirPapel(lote.getUnidadeId(), Papel.SECRETARIA, Papel.ADMINISTRACAO);
        autorizacao.exigirSegundoFator();
        if (!"APROVADO".equals(lote.getStatus())) {
            throw ErroDominio.de(CodigoErro.LOTE_NAO_APROVADO);
        }

        var linhasValidas = linhaRepository.findByLoteIdAndStatus(loteId, "VALIDA");
        // pré-carga em lote das chaves já existentes — uma consulta para a execução inteira
        var identificadores = linhasValidas.stream()
                .map(l -> identificadorExterno(lote.getUnidadeId(), l.getChaveOrigem())).toList();
        Map<String, UUID> existentes = pessoas.pessoaIdsPorIdentificadoresExternos(identificadores);

        int importadas = 0;
        for (ImportacaoLinha linha : linhasValidas) {
            try {
                Map<String, String> dados = objectMapper.readValue(linha.getDados(), Map.class);
                String identificador = identificadorExterno(lote.getUnidadeId(), linha.getChaveOrigem());
                var existente = existentes.get(identificador);
                if (existente != null) {
                    linha.marcarExistente(existente);
                    continue;
                }
                // o módulo de pessoas é dono das invariantes de cadastro e vínculo —
                // importação jamais toca entidades ou repositórios alheios
                UUID pessoaId = pessoas.cadastrarImportado(lote.getUnidadeId(), lote.getCategoriaVinculo(),
                        new PessoasImportacaoOperacoes.DadosPessoaImportada(dados.get("nome"),
                                parseData(dados.get("data_nascimento")), vazio(dados.get("email")),
                                vazio(dados.get("telefone")), vazio(dados.get("endereco")), vazio(dados.get("bairro")),
                                vazio(dados.get("cidade")), vazio(dados.get("uf")), vazio(dados.get("cep")),
                                identificador));
                linha.marcarImportada(pessoaId);
                importadas++;
            } catch (ErroDominio e) {
                throw e;
            } catch (Exception e) {
                throw new IllegalStateException("Falha ao importar linha " + linha.getNumeroLinha(), e);
            }
        }
        lote.marcarExecutado(importadas);

        var unidade = estrutura.consultarUnidade(lote.getUnidadeId());
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), lote.getUnidadeId(), null),
                "IMPORTACAO_EXECUTADA", "importacao_lote", loteId, ResultadoAuditoria.SUCESSO);
        return lote;
    }

    /**
     * Reversão com preservação legítima: remove pessoas e vínculos criados pelo lote
     * SOMENTE se não foram alterados depois da execução. Registros modificados ou que
     * ganharam vida própria (outros vínculos, participações) são preservados e reportados.
     */
    public ResultadoReversao reverter(UUID loteId) {
        ImportacaoLote lote = buscarParaAtualizar(loteId);
        autorizacao.exigirPapel(lote.getUnidadeId(), Papel.SECRETARIA, Papel.ADMINISTRACAO);
        autorizacao.exigirSegundoFator();
        if (!"EXECUTADO".equals(lote.getStatus())) {
            throw ErroDominio.de(CodigoErro.LOTE_NAO_EXECUTADO);
        }

        var linhasImportadas = linhaRepository.findByLoteIdAndStatus(loteId, "IMPORTADA");
        // decisão de reversão é do módulo de pessoas, processada em lote — sem N+1
        var destinos = pessoas.reverterPessoasImportadas(
                linhasImportadas.stream().map(ImportacaoLinha::getPessoaId).toList(), lote.getExecutadoEm());
        int revertidas = 0;
        int preservadas = 0;
        for (ImportacaoLinha linha : linhasImportadas) {
            var destino = destinos.getOrDefault(linha.getPessoaId(),
                    PessoasImportacaoOperacoes.DestinoReversao.INEXISTENTE);
            switch (destino) {
                case REVERTIDA, INEXISTENTE -> {
                    linha.marcarRevertida();
                    revertidas++;
                }
                case PRESERVADA -> {
                    linha.marcarPreservada();
                    preservadas++;
                }
            }
        }
        lote.marcarRevertido();

        var unidade = estrutura.consultarUnidade(lote.getUnidadeId());
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), lote.getUnidadeId(), null),
                "IMPORTACAO_REVERTIDA", "importacao_lote", loteId, ResultadoAuditoria.SUCESSO);
        return new ResultadoReversao(revertidas, preservadas);
    }

    public ImportacaoLote buscar(UUID loteId) {
        return loteRepository.findById(loteId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.LOTE_NAO_ENCONTRADO));
    }

    private ImportacaoLote buscarParaAtualizar(UUID loteId) {
        return loteRepository.buscarParaAtualizar(loteId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.LOTE_NAO_ENCONTRADO));
    }

    public List<ImportacaoLinha> linhas(UUID loteId) {
        return linhaRepository.findByLoteIdOrderByNumeroLinha(loteId);
    }

    private String chaveDeOrigem(Map<String, String> dados, int numeroLinha) {
        String explicita = dados.get("id_origem");
        if (explicita != null && !explicita.isBlank()) {
            return explicita.trim();
        }
        return "linha-" + numeroLinha + "-" + Integer.toHexString(dados.toString().hashCode());
    }

    private String identificadorExterno(UUID unidadeId, String chaveOrigem) {
        return "importacao:" + unidadeId + ":" + chaveOrigem;
    }

    private boolean homonimoExistente(Map<String, String> dados, java.util.Set<String> homonimos) {
        LocalDate nascimento = parseData(dados.get("data_nascimento"));
        if (nascimento == null) {
            return false;
        }
        return homonimos.contains(chaveHomonimo(dados.get("nome"), nascimento));
    }

    /** Mesma comparação da consulta case-insensitive: nome aparado, ignorando caixa. */
    private String chaveHomonimo(String nome, LocalDate nascimento) {
        return (nome == null ? "" : nome.trim().toLowerCase(java.util.Locale.ROOT)) + "|" + nascimento;
    }

    /**
     * Projeção whitelist: apenas colunas que o importador consome entram nos dados
     * persistidos, com tamanho de campo limitado. Coluna arbitrária da planilha —
     * inclusive as que improvisam dados sensíveis — é descartada já na análise.
     */
    private Map<String, String> filtrarColunas(CSVRecord registro) {
        if (registro.size() > MAX_COLUNAS) {
            throw ErroDominio.validacao("arquivo",
                    "arquivo excede o limite de " + MAX_COLUNAS + " colunas — revise o layout da planilha");
        }
        Map<String, String> dados = new LinkedHashMap<>();
        for (Map.Entry<String, String> entrada : registro.toMap().entrySet()) {
            String coluna = entrada.getKey() == null ? "" : entrada.getKey().trim().toLowerCase(java.util.Locale.ROOT);
            if (!COLUNAS_PERSISTIDAS.contains(coluna)) {
                continue;
            }
            String valor = entrada.getValue();
            if (valor != null && valor.length() > MAX_CARACTERES_CAMPO) {
                throw ErroDominio.validacao(coluna, "campo excede o limite de " + MAX_CARACTERES_CAMPO + " caracteres");
            }
            dados.put(coluna, valor);
        }
        return dados;
    }

    private Map<String, String> validar(Map<String, String> dados) {
        Map<String, String> erros = new LinkedHashMap<>();
        if (dados.get("nome") == null || dados.get("nome").isBlank()) {
            erros.put("nome", "obrigatório");
        }
        String nascimento = dados.get("data_nascimento");
        if (nascimento != null && !nascimento.isBlank() && parseData(nascimento) == null) {
            erros.put("data_nascimento", "formato inválido — use dd/mm/aaaa ou aaaa-mm-dd");
        }
        return erros;
    }

    private LocalDate parseData(String valor) {
        if (valor == null || valor.isBlank()) {
            return null;
        }
        try {
            return LocalDate.parse(valor.trim(), DATA_BR);
        } catch (DateTimeParseException ignorado) {
            try {
                return LocalDate.parse(valor.trim(), DATA_ISO);
            } catch (DateTimeParseException e) {
                return null;
            }
        }
    }

    private String normalizar(String texto) {
        return texto == null ? "" : texto.trim().toLowerCase().replaceAll("\\s+", " ");
    }

    private String vazio(String valor) {
        return valor == null || valor.isBlank() ? null : valor.trim();
    }

    public record ResultadoReversao(int revertidas, int preservadas) {
    }

    /** Lotes da unidade em ordem recensa — leitura autorizada no serviço. */
    @Transactional(readOnly = true)
    public List<ImportacaoLote> listarDaUnidade(UUID unidadeId) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO);
        return loteRepository.findByUnidadeIdOrderByCriadoEmDesc(unidadeId);
    }

    /** Busca com autorização de leitura — secretaria/administração/dirigente da unidade do lote. */
    @Transactional(readOnly = true)
    public ImportacaoLote buscarAutorizado(UUID loteId) {
        ImportacaoLote lote = buscar(loteId);
        autorizacao.exigirPapel(lote.getUnidadeId(), Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE);
        return lote;
    }
}
