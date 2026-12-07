package org.koinonia.tesouraria.internal.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.koinonia.tesouraria.internal.app.TesourariaApplicationService;
import org.koinonia.tesouraria.internal.app.TesourariaApplicationService.Consolidado;
import org.koinonia.tesouraria.internal.domain.Lancamento;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class TesourariaController {

    private final TesourariaApplicationService service;

    public TesourariaController(TesourariaApplicationService service) {
        this.service = service;
    }

    public record LancamentoRequisicao(@NotBlank @Size(max = 10) String tipo,
                                       @NotBlank @Size(max = 100) String categoria,
                                       @Positive long valorCentavos,
                                       @NotNull LocalDate dataLancamento,
                                       @Size(max = 500) String descricao,
                                       @Size(max = 300) String comprovanteChave,
                                       @Size(max = 100) String contaFinanceira) {
    }

    public record LancamentoResposta(UUID id, String tipo, String categoria, long valorCentavos,
                                     LocalDate dataLancamento, String descricao, String comprovanteChave,
                                     String contaFinanceira, String status, boolean movimentoInterno,
                                     UUID lancamentoParId, String motivoEstorno) {
        static LancamentoResposta de(Lancamento l) {
            return new LancamentoResposta(l.getId(), l.getTipo(), l.getCategoria(), l.getValorCentavos(),
                    l.getDataLancamento(), l.getDescricao(), l.getComprovanteChave(), l.getContaFinanceira(),
                    l.getStatus(), l.isMovimentoInterno(), l.getLancamentoParId(), l.getMotivoEstorno());
        }
    }

    public record FechamentoResposta(int ano, int mes, String status, String motivoDevolucao,
                                     Long valorRecebidoCentavos) {
    }

    static FechamentoResposta fechamentoResposta(org.koinonia.tesouraria.internal.domain.FechamentoMensal f) {
        return new FechamentoResposta(f.getAno(), f.getMes(), f.getStatus(), f.getMotivoDevolucao(),
                f.getValorRecebidoCentavos());
    }

    public record ConsolidadoResposta(int ano, int mes, long entradasCentavos, long saidasCentavos,
                                      long saldoCentavos, Map<String, long[]> porUnidade,
                                      Map<String, long[]> porCategoria, Object fechamentos) {
        static ConsolidadoResposta de(Consolidado c) {
            var porUnidade = c.porUnidade().entrySet().stream()
                    .collect(Collectors.toMap(e -> e.getKey().toString(), Map.Entry::getValue, (a, b) -> a,
                            java.util.LinkedHashMap::new));
            return new ConsolidadoResposta(c.ano(), c.mes(), c.entradasCentavos(), c.saidasCentavos(),
                    c.saldoCentavos(), porUnidade, c.porCategoria(), c.fechamentos());
        }
    }

    @PostMapping("/unidades/{unidadeId}/tesouraria/lancamentos")
    @ResponseStatus(HttpStatus.CREATED)
    public LancamentoResposta registrar(@PathVariable UUID unidadeId, @Valid @RequestBody LancamentoRequisicao req) {
        return LancamentoResposta.de(service.registrar(unidadeId, req.tipo(), req.categoria(),
                req.valorCentavos(), req.dataLancamento(), req.descricao(), req.comprovanteChave(),
                req.contaFinanceira()));
    }

    @GetMapping("/unidades/{unidadeId}/tesouraria/lancamentos")
    public List<LancamentoResposta> doMes(@PathVariable UUID unidadeId, @RequestParam int ano, @RequestParam int mes) {
        return service.lancamentosDoMes(unidadeId, ano, mes).stream().map(LancamentoResposta::de).toList();
    }

    @PatchMapping("/tesouraria/lancamentos/{lancamentoId}")
    public LancamentoResposta editar(@PathVariable UUID lancamentoId, @Valid @RequestBody LancamentoRequisicao req) {
        return LancamentoResposta.de(service.editar(lancamentoId, req.tipo(), req.categoria(), req.valorCentavos(),
                req.dataLancamento(), req.descricao(), req.comprovanteChave(), req.contaFinanceira()));
    }

    public record ConciliacaoRequisicao(boolean conciliado) {
    }

    @PostMapping("/tesouraria/lancamentos/{lancamentoId}/conciliacao")
    public LancamentoResposta conciliar(@PathVariable UUID lancamentoId, @RequestBody ConciliacaoRequisicao req) {
        return LancamentoResposta.de(service.conciliar(lancamentoId, req.conciliado()));
    }

    public record EstornoRequisicao(@NotBlank @Size(max = 500) String motivo) {
    }

    @PostMapping("/tesouraria/lancamentos/{lancamentoId}/estorno")
    public LancamentoResposta estornar(@PathVariable UUID lancamentoId, @Valid @RequestBody EstornoRequisicao req) {
        return LancamentoResposta.de(service.estornar(lancamentoId, req.motivo()));
    }

    public record RepasseRequisicao(@NotNull UUID destinoId, @Positive long valorCentavos,
                                    @NotNull LocalDate dataLancamento, @Size(max = 500) String descricao) {
    }

    public record RepasseResposta(LancamentoResposta saida, LancamentoResposta entrada) {
    }

    @PostMapping("/unidades/{unidadeId}/tesouraria/repasses")
    @ResponseStatus(HttpStatus.CREATED)
    public RepasseResposta repasse(@PathVariable UUID unidadeId, @Valid @RequestBody RepasseRequisicao req) {
        var par = service.registrarRepasse(unidadeId, req.destinoId(), req.valorCentavos(),
                req.dataLancamento(), req.descricao());
        return new RepasseResposta(LancamentoResposta.de(par.saida()), LancamentoResposta.de(par.entrada()));
    }

    @PostMapping("/unidades/{unidadeId}/tesouraria/fechamentos/{ano}/{mes}/envio")
    public FechamentoResposta enviar(@PathVariable UUID unidadeId, @PathVariable int ano, @PathVariable int mes) {
        return fechamentoResposta(service.enviar(unidadeId, ano, mes));
    }

    public record RecebimentoRequisicao(Long valorRecebidoCentavos) {
    }

    @PostMapping("/unidades/{unidadeId}/tesouraria/fechamentos/{ano}/{mes}/recebimento")
    public FechamentoResposta receber(@PathVariable UUID unidadeId, @PathVariable int ano, @PathVariable int mes,
                                      @RequestBody(required = false) RecebimentoRequisicao req) {
        return fechamentoResposta(service.receber(unidadeId, ano, mes,
                req == null ? null : req.valorRecebidoCentavos()));
    }

    public record DevolucaoRequisicao(@NotBlank @Size(max = 500) String motivo) {
    }

    @PostMapping("/unidades/{unidadeId}/tesouraria/fechamentos/{ano}/{mes}/devolucao")
    public FechamentoResposta devolver(@PathVariable UUID unidadeId, @PathVariable int ano, @PathVariable int mes,
                                       @Valid @RequestBody DevolucaoRequisicao req) {
        return fechamentoResposta(service.devolver(unidadeId, ano, mes, req.motivo()));
    }

    @PostMapping("/unidades/{unidadeId}/tesouraria/fechamentos/{ano}/{mes}/homologacao")
    public FechamentoResposta homologar(@PathVariable UUID unidadeId, @PathVariable int ano, @PathVariable int mes) {
        return fechamentoResposta(service.homologar(unidadeId, ano, mes));
    }

    @GetMapping("/unidades/{unidadeId}/tesouraria/fechamentos/{ano}/{mes}")
    public FechamentoResposta consultar(@PathVariable UUID unidadeId, @PathVariable int ano, @PathVariable int mes) {
        return fechamentoResposta(service.consultarFechamento(unidadeId, ano, mes));
    }

    @GetMapping("/unidades/{unidadeId}/tesouraria/consolidado")
    public ConsolidadoResposta consolidado(@PathVariable UUID unidadeId, @RequestParam int ano, @RequestParam int mes) {
        return ConsolidadoResposta.de(service.consolidado(unidadeId, ano, mes));
    }
}
