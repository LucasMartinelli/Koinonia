package org.koinonia.importacao.internal.web;

import java.util.List;
import java.util.UUID;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.Papel;
import org.koinonia.importacao.internal.app.ImportacaoApplicationService;
import org.koinonia.importacao.internal.app.ImportacaoApplicationService.ResultadoReversao;
import org.koinonia.importacao.internal.domain.ImportacaoLinha;
import org.koinonia.importacao.internal.domain.ImportacaoLote;
import org.koinonia.importacao.internal.domain.ImportacaoLoteRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1")
public class ImportacoesController {

    private final ImportacaoApplicationService importacaoService;
    private final ImportacaoLoteRepository loteRepository;
    private final Autorizacao autorizacao;

    public ImportacoesController(ImportacaoApplicationService importacaoService,
                                 ImportacaoLoteRepository loteRepository, Autorizacao autorizacao) {
        this.importacaoService = importacaoService;
        this.loteRepository = loteRepository;
        this.autorizacao = autorizacao;
    }

    @PostMapping("/unidades/{unidadeId}/importacoes/pessoas")
    @ResponseStatus(HttpStatus.CREATED)
    public LoteResposta enviar(@PathVariable UUID unidadeId, @RequestParam("arquivo") MultipartFile arquivo,
                               @RequestParam("categoriaVinculo") String categoriaVinculo) throws Exception {
        ImportacaoLote lote = importacaoService.enviarEAnalisar(unidadeId, arquivo.getOriginalFilename(),
                arquivo.getBytes(), categoriaVinculo);
        return LoteResposta.de(lote);
    }

    @GetMapping("/unidades/{unidadeId}/importacoes")
    public List<LoteResposta> listar(@PathVariable UUID unidadeId) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO);
        return loteRepository.findByUnidadeIdOrderByCriadoEmDesc(unidadeId).stream().map(LoteResposta::de).toList();
    }

    @GetMapping("/importacoes/{loteId}")
    public LoteResposta consultar(@PathVariable UUID loteId) {
        ImportacaoLote lote = importacaoService.buscar(loteId);
        autorizacao.exigirPapel(lote.getUnidadeId(), Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE);
        return LoteResposta.de(lote);
    }

    @GetMapping("/importacoes/{loteId}/linhas")
    public List<LinhaResposta> linhas(@PathVariable UUID loteId) {
        ImportacaoLote lote = importacaoService.buscar(loteId);
        autorizacao.exigirPapel(lote.getUnidadeId(), Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE);
        return importacaoService.linhas(loteId).stream().map(LinhaResposta::de).toList();
    }

    @PostMapping("/importacoes/{loteId}/aprovar")
    public LoteResposta aprovar(@PathVariable UUID loteId) {
        return LoteResposta.de(importacaoService.aprovar(loteId));
    }

    @PostMapping("/importacoes/{loteId}/executar")
    public LoteResposta executar(@PathVariable UUID loteId) {
        return LoteResposta.de(importacaoService.executar(loteId));
    }

    @PostMapping("/importacoes/{loteId}/reverter")
    public ResultadoReversao reverter(@PathVariable UUID loteId) {
        return importacaoService.reverter(loteId);
    }

    public record LoteResposta(UUID id, UUID unidadeId, String nomeArquivo, String status, int totalLinhas,
                               int linhasValidas, int linhasInvalidas, int linhasDuplicadas, int linhasImportadas) {
        static LoteResposta de(ImportacaoLote l) {
            return new LoteResposta(l.getId(), l.getUnidadeId(), l.getNomeArquivo(), l.getStatus(), l.getTotalLinhas(),
                    l.getLinhasValidas(), l.getLinhasInvalidas(), l.getLinhasDuplicadas(), l.getLinhasImportadas());
        }
    }

    public record LinhaResposta(int numeroLinha, String chaveOrigem, String status, String dados, String erros,
                                UUID pessoaId) {
        static LinhaResposta de(ImportacaoLinha l) {
            return new LinhaResposta(l.getNumeroLinha(), l.getChaveOrigem(), l.getStatus(), l.getDados(), l.getErros(),
                    l.getPessoaId());
        }
    }
}
