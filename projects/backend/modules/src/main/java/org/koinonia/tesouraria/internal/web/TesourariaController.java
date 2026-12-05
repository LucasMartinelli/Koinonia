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
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/unidades/{unidadeId}/tesouraria")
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
                                       @Size(max = 300) String comprovanteChave) {
    }

    public record LancamentoResposta(UUID id, String tipo, String categoria, long valorCentavos,
                                     LocalDate dataLancamento, String descricao, String comprovanteChave) {
        static LancamentoResposta de(Lancamento l) {
            return new LancamentoResposta(l.getId(), l.getTipo(), l.getCategoria(), l.getValorCentavos(),
                    l.getDataLancamento(), l.getDescricao(), l.getComprovanteChave());
        }
    }

    public record FechamentoResposta(int ano, int mes, String status) {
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

    @PostMapping("/lancamentos")
    @ResponseStatus(HttpStatus.CREATED)
    public LancamentoResposta registrar(@PathVariable UUID unidadeId, @Valid @RequestBody LancamentoRequisicao req) {
        return LancamentoResposta.de(service.registrar(unidadeId, req.tipo(), req.categoria(),
                req.valorCentavos(), req.dataLancamento(), req.descricao(), req.comprovanteChave()));
    }

    @GetMapping("/lancamentos")
    public List<LancamentoResposta> doMes(@PathVariable UUID unidadeId, @RequestParam int ano, @RequestParam int mes) {
        return service.lancamentosDoMes(unidadeId, ano, mes).stream().map(LancamentoResposta::de).toList();
    }

    @PostMapping("/fechamentos/{ano}/{mes}/prestacao")
    public FechamentoResposta prestar(@PathVariable UUID unidadeId, @PathVariable int ano, @PathVariable int mes) {
        var f = service.prestar(unidadeId, ano, mes);
        return new FechamentoResposta(f.getAno(), f.getMes(), f.getStatus());
    }

    @PostMapping("/fechamentos/{ano}/{mes}/aprovacao")
    public FechamentoResposta aprovar(@PathVariable UUID unidadeId, @PathVariable int ano, @PathVariable int mes) {
        var f = service.aprovar(unidadeId, ano, mes);
        return new FechamentoResposta(f.getAno(), f.getMes(), f.getStatus());
    }

    @GetMapping("/consolidado")
    public ConsolidadoResposta consolidado(@PathVariable UUID unidadeId, @RequestParam int ano, @RequestParam int mes) {
        return ConsolidadoResposta.de(service.consolidado(unidadeId, ano, mes));
    }
}
