package org.koinonia.importacao.internal.app;

import com.fasterxml.jackson.databind.ObjectMapper;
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
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.koinonia.pessoas.internal.domain.Pessoa;
import org.koinonia.pessoas.internal.domain.PessoaRepository;
import org.koinonia.pessoas.internal.domain.Vinculo;
import org.koinonia.pessoas.internal.domain.VinculoRepository;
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

    private final ImportacaoLoteRepository loteRepository;
    private final ImportacaoLinhaRepository linhaRepository;
    private final PessoaRepository pessoaRepository;
    private final VinculoRepository vinculoRepository;
    private final ArquivoStoragePort storage;
    private final EstruturaOperacoes estrutura;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;
    private final ObjectMapper objectMapper;

    public ImportacaoApplicationService(ImportacaoLoteRepository loteRepository,
                                        ImportacaoLinhaRepository linhaRepository,
                                        PessoaRepository pessoaRepository, VinculoRepository vinculoRepository,
                                        ArquivoStoragePort storage, EstruturaOperacoes estrutura,
                                        Autorizacao autorizacao, Auditoria auditoria, ObjectMapper objectMapper) {
        this.loteRepository = loteRepository;
        this.linhaRepository = linhaRepository;
        this.pessoaRepository = pessoaRepository;
        this.vinculoRepository = vinculoRepository;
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

        String storageKey = "importacoes/" + unidadeId + "/" + UUID.randomUUID() + ".csv";
        storage.guardar(storageKey, conteudoCsv, "text/csv");

        ImportacaoLote lote = loteRepository.save(
                new ImportacaoLote(unidadeId, storageKey, nomeArquivo, categoriaVinculo, conta.contaId()));

        int total = 0, validas = 0, invalidas = 0, duplicadas = 0;
        try {
            String csv = new String(conteudoCsv, StandardCharsets.UTF_8);
            CSVParser parser = CSVFormat.DEFAULT.builder()
                    .setHeader().setSkipHeaderRecord(true).setTrim(true).build()
                    .parse(new StringReader(csv));
            for (CSVRecord registro : parser) {
                total++;
                Map<String, String> dados = new LinkedHashMap<>(registro.toMap());
                String chaveOrigem = chaveDeOrigem(dados, total);
                ImportacaoLinha linha = new ImportacaoLinha(lote.getId(), total, chaveOrigem,
                        objectMapper.writeValueAsString(dados));

                Map<String, String> erros = validar(dados);
                if (!erros.isEmpty()) {
                    linha.marcarInvalida(objectMapper.writeValueAsString(erros));
                    invalidas++;
                } else if (chaveJaExistente(unidadeId, chaveOrigem)) {
                    linha.marcarExistente(null);
                } else if (homonimoExistente(dados)) {
                    linha.marcarDuplicadoCandidato(objectMapper.writeValueAsString(
                            Map.of("aviso", "Já existe pessoa com mesmo nome e data de nascimento — homônimo não é fundido automaticamente")));
                    duplicadas++;
                } else {
                    validas++;
                }
                linhaRepository.save(linha);
            }
            lote.marcarAnalisado(total, validas, invalidas, duplicadas);
        } catch (ErroDominio e) {
            throw e;
        } catch (Exception e) {
            lote.marcarFalhou();
            throw ErroDominio.validacao("Não foi possível interpretar o CSV: " + e.getMessage());
        }

        auditoria.registrar(conta.contaId(), new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "IMPORTACAO_ANALISADA", "importacao_lote", lote.getId(), ResultadoAuditoria.SUCESSO);
        return lote;
    }

    public ImportacaoLote aprovar(UUID loteId) {
        ImportacaoLote lote = buscar(loteId);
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
        ImportacaoLote lote = buscar(loteId);
        autorizacao.exigirPapel(lote.getUnidadeId(), Papel.SECRETARIA, Papel.ADMINISTRACAO);
        autorizacao.exigirSegundoFator();
        if (!"APROVADO".equals(lote.getStatus())) {
            throw ErroDominio.conflito("Somente lotes aprovados podem ser executados");
        }

        int importadas = 0;
        for (ImportacaoLinha linha : linhaRepository.findByLoteIdAndStatus(loteId, "VALIDA")) {
            try {
                Map<String, String> dados = objectMapper.readValue(linha.getDados(), Map.class);
                String identificador = identificadorExterno(lote.getUnidadeId(), linha.getChaveOrigem());
                var existente = pessoaRepository.findByIdentificadorExterno(identificador);
                if (existente.isPresent()) {
                    linha.marcarExistente(existente.get().getId());
                    continue;
                }
                Pessoa pessoa = new Pessoa(dados.get("nome"), parseData(dados.get("data_nascimento")),
                        vazio(dados.get("email")), vazio(dados.get("telefone")));
                pessoa.atualizar(pessoa.getNome(), pessoa.getDataNascimento(), pessoa.getEmail(), pessoa.getTelefone(),
                        vazio(dados.get("endereco")), vazio(dados.get("bairro")), vazio(dados.get("cidade")),
                        vazio(dados.get("uf")), vazio(dados.get("cep")));
                pessoa.definirIdentificadorExterno(identificador);
                pessoaRepository.save(pessoa);
                vinculoRepository.save(new Vinculo(pessoa.getId(), lote.getUnidadeId(),
                        lote.getCategoriaVinculo(), LocalDate.now()));
                linha.marcarImportada(pessoa.getId());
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
        ImportacaoLote lote = buscar(loteId);
        autorizacao.exigirPapel(lote.getUnidadeId(), Papel.SECRETARIA, Papel.ADMINISTRACAO);
        autorizacao.exigirSegundoFator();
        if (!"EXECUTADO".equals(lote.getStatus())) {
            throw ErroDominio.conflito("Somente lotes executados podem ser revertidos");
        }

        int revertidas = 0;
        int preservadas = 0;
        for (ImportacaoLinha linha : linhaRepository.findByLoteIdAndStatus(loteId, "IMPORTADA")) {
            Pessoa pessoa = pessoaRepository.findById(linha.getPessoaId()).orElse(null);
            if (pessoa == null) {
                linha.marcarRevertida();
                revertidas++;
                continue;
            }
            // alteração legítima: atualizadoEm posterior à execução do lote OU vínculos além do criado
            boolean modificada = pessoa.getAtualizadoEm() != null
                    && lote.getExecutadoEm() != null
                    && pessoa.getAtualizadoEm().isAfter(lote.getExecutadoEm());
            long vinculosDaPessoa = vinculoRepository.findByPessoaId(pessoa.getId()).size();
            if (modificada || vinculosDaPessoa > 1) {
                linha.marcarPreservada();
                preservadas++;
                continue;
            }
            for (Vinculo vinculo : vinculoRepository.findByPessoaId(pessoa.getId())) {
                vinculoRepository.delete(vinculo);
            }
            pessoaRepository.delete(pessoa);
            linha.marcarRevertida();
            revertidas++;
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
                .orElseThrow(() -> ErroDominio.naoEncontrado("Lote de importação não encontrado"));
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

    private boolean chaveJaExistente(UUID unidadeId, String chaveOrigem) {
        return pessoaRepository.findByIdentificadorExterno(identificadorExterno(unidadeId, chaveOrigem)).isPresent();
    }

    private boolean homonimoExistente(Map<String, String> dados) {
        LocalDate nascimento = parseData(dados.get("data_nascimento"));
        if (nascimento == null) {
            return false;
        }
        String nome = dados.get("nome") == null ? "" : dados.get("nome").trim();
        return !pessoaRepository.findByNomeIgnoreCaseAndDataNascimento(nome, nascimento).isEmpty();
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
