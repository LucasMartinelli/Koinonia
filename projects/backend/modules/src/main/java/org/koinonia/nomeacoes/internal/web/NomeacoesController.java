package org.koinonia.nomeacoes.internal.web;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.koinonia.nomeacoes.internal.app.NomeacoesApplicationService;
import org.koinonia.nomeacoes.internal.domain.CargoPessoa;
import org.koinonia.nomeacoes.internal.domain.Nomeacao;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Endpoints de nomeações e cargos eclesiásticos. Autorização sempre no
 * application service — o controller apenas adapta o transporte.
 */
@RestController
@RequestMapping("/api/v1")
public class NomeacoesController {

    private final NomeacoesApplicationService service;

    public NomeacoesController(NomeacoesApplicationService service) {
        this.service = service;
    }

    public record InstituicaoRequisicao(UUID pessoaId, String tipo, UUID unidadeId, String departamento,
                                        UUID grupoId, String funcaoExibicao, LocalDate inicioVigencia,
                                        Boolean interina) {
    }

    public record NomeacaoResposta(UUID id, UUID pessoaId, UUID unidadeId, String tipo, String departamento,
                                   UUID grupoId, String funcaoExibicao, LocalDate inicioVigencia,
                                   LocalDate fimVigencia, boolean interina) {
        static NomeacaoResposta de(Nomeacao n) {
            return new NomeacaoResposta(n.getId(), n.getPessoaId(), n.getUnidadeId(), n.getTipo(), n.getDepartamento(),
                    n.getGrupoId(), n.getFuncaoExibicao(), n.getInicioVigencia(), n.getFimVigencia(), n.isInterina());
        }
    }

    @PostMapping("/nomeacoes")
    public ResponseEntity<NomeacaoResposta> instituir(@RequestBody InstituicaoRequisicao requisicao) {
        var nomeacao = service.instituir(requisicao.pessoaId(), requisicao.tipo(), requisicao.unidadeId(),
                requisicao.departamento(), requisicao.grupoId(), requisicao.funcaoExibicao(),
                requisicao.inicioVigencia(), Boolean.TRUE.equals(requisicao.interina()));
        return ResponseEntity.status(HttpStatus.CREATED).body(NomeacaoResposta.de(nomeacao));
    }

    public record DestituicaoRequisicao(LocalDate fimVigencia) {
    }

    @PostMapping("/nomeacoes/{id}/destituicao")
    public NomeacaoResposta destituir(@PathVariable UUID id, @RequestBody(required = false) DestituicaoRequisicao r) {
        return NomeacaoResposta.de(service.destituir(id, r == null ? null : r.fimVigencia()));
    }

    @GetMapping("/unidades/{unidadeId}/nomeacoes")
    public List<NomeacaoResposta> daUnidade(@PathVariable UUID unidadeId, @RequestParam(required = false) String tipo) {
        return service.nomeacoesDaUnidade(unidadeId, tipo).stream().map(NomeacaoResposta::de).toList();
    }

    @GetMapping("/pessoas/{pessoaId}/nomeacoes")
    public List<NomeacaoResposta> daPessoa(@PathVariable UUID pessoaId) {
        return service.nomeacoesDaPessoa(pessoaId).stream().map(NomeacaoResposta::de).toList();
    }

    public record CargoRequisicao(UUID pessoaId, UUID unidadeId, String cargo, LocalDate inicioVigencia) {
    }

    public record CargoResposta(UUID id, UUID pessoaId, UUID unidadeId, String cargo,
                                LocalDate inicioVigencia, LocalDate fimVigencia) {
        static CargoResposta de(CargoPessoa c) {
            return new CargoResposta(c.getId(), c.getPessoaId(), c.getUnidadeId(), c.getCargo(),
                    c.getInicioVigencia(), c.getFimVigencia());
        }
    }

    @PostMapping("/cargos")
    public ResponseEntity<CargoResposta> registrarCargo(@RequestBody CargoRequisicao requisicao) {
        var cargo = service.registrarCargo(requisicao.pessoaId(), requisicao.unidadeId(), requisicao.cargo(),
                requisicao.inicioVigencia());
        return ResponseEntity.status(HttpStatus.CREATED).body(CargoResposta.de(cargo));
    }

    @PostMapping("/cargos/{id}/encerramento")
    public CargoResposta encerrarCargo(@PathVariable UUID id, @RequestBody(required = false) DestituicaoRequisicao r) {
        return CargoResposta.de(service.encerrarCargo(id, r == null ? null : r.fimVigencia()));
    }

    @GetMapping("/pessoas/{pessoaId}/cargos")
    public List<CargoResposta> cargosDaPessoa(@PathVariable UUID pessoaId) {
        return service.cargosDaPessoa(pessoaId).stream().map(CargoResposta::de).toList();
    }
}
