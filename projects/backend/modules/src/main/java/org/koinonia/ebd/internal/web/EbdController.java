package org.koinonia.ebd.internal.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.koinonia.ebd.internal.app.EbdApplicationService;
import org.koinonia.ebd.internal.app.EbdApplicationService.RegistroChamada;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class EbdController {

    private final EbdApplicationService service;

    public EbdController(EbdApplicationService service) {
        this.service = service;
    }

    public record RegistroRequisicao(UUID pessoaId, @Size(max = 200) String nomeVisitante, boolean presente) {
    }

    public record ChamadaRequisicao(List<RegistroRequisicao> registros) {
    }

    public record ChamadaResposta(UUID chamadaId, List<RegistroRequisicao> registros, boolean recesso) {
    }

    @PutMapping("/ebd/salas/{grupoId}/chamadas/{data}")
    public ChamadaResposta registrar(@PathVariable UUID grupoId,
                                     @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data,
                                     @RequestBody ChamadaRequisicao req) {
        var registros = req.registros() == null ? List.<RegistroChamada>of()
                : req.registros().stream().map(r -> new RegistroChamada(r.pessoaId(), r.nomeVisitante(), r.presente()))
                .toList();
        var chamada = service.registrarChamada(grupoId, data, registros);
        return new ChamadaResposta(chamada.getId(), req.registros(), false);
    }

    @GetMapping("/ebd/salas/{grupoId}/chamadas/{data}")
    public ChamadaResposta consultar(@PathVariable UUID grupoId,
                                     @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data) {
        var leitura = service.chamadaDaSala(grupoId, data);
        return new ChamadaResposta(leitura.chamadaId(),
                leitura.registros().stream().map(r -> new RegistroRequisicao(r.pessoaId(), r.nomeVisitante(),
                        r.presente())).toList(), leitura.recesso());
    }

    public record RecessoRequisicao(@NotNull LocalDate data, @Size(max = 300) String motivo) {
    }

    public record RecessoResposta(UUID id, LocalDate data, String motivo) {
    }

    @PostMapping("/unidades/{unidadeId}/ebd/recessos")
    public RecessoResposta registrarRecesso(@PathVariable UUID unidadeId, @Valid @RequestBody RecessoRequisicao req) {
        var recesso = service.registrarRecesso(unidadeId, req.data(), req.motivo());
        return new RecessoResposta(recesso.getId(), recesso.getData(), recesso.getMotivo());
    }

    @GetMapping("/unidades/{unidadeId}/ebd/recessos")
    public List<RecessoResposta> recessos(@PathVariable UUID unidadeId) {
        return service.recessosDaUnidade(unidadeId).stream()
                .map(r -> new RecessoResposta(r.getId(), r.getData(), r.getMotivo())).toList();
    }

    @DeleteMapping("/ebd/recessos/{recessoId}")
    public void removerRecesso(@PathVariable UUID recessoId) {
        service.removerRecesso(recessoId);
    }

    public record FaltaResposta(UUID pessoaId, int faltasConsecutivas) {
    }

    @GetMapping("/ebd/salas/{grupoId}/faltas")
    public List<FaltaResposta> faltas(@PathVariable UUID grupoId) {
        return service.faltasConsecutivas(grupoId).stream()
                .map(f -> new FaltaResposta(f.pessoaId(), f.faltasConsecutivas())).toList();
    }

    public record ItemPedidoResposta(UUID grupoId, String nomeSala, int quantidadeSugerida, int quantidadeFinal,
                                     boolean ajustadaManualmente) {
    }

    public record PedidoResposta(String status, List<ItemPedidoResposta> itens) {
    }

    @GetMapping("/unidades/{unidadeId}/ebd/pedidos-revistas/{ano}/{trimestre}")
    public PedidoResposta pedido(@PathVariable UUID unidadeId, @PathVariable int ano, @PathVariable int trimestre) {
        var pedido = service.pedidoDoTrimestre(unidadeId, ano, trimestre);
        var itens = service.itensDoPedido(unidadeId, ano, trimestre).stream()
                .map(i -> new ItemPedidoResposta(i.grupoId(), i.nomeSala(), i.quantidadeSugerida(), i.quantidadeFinal(),
                        i.ajustadaManualmente())).toList();
        return new PedidoResposta(pedido.getStatus(), itens);
    }

    public record AjusteItemRequisicao(@PositiveOrZero int quantidade) {
    }

    @PutMapping("/unidades/{unidadeId}/ebd/pedidos-revistas/{ano}/{trimestre}/itens/{grupoId}")
    public void ajustarItem(@PathVariable UUID unidadeId, @PathVariable int ano, @PathVariable int trimestre,
                            @PathVariable UUID grupoId, @Valid @RequestBody AjusteItemRequisicao req) {
        service.ajustarItem(unidadeId, ano, trimestre, grupoId, req.quantidade());
    }

    @PostMapping("/unidades/{unidadeId}/ebd/pedidos-revistas/{ano}/{trimestre}/envio")
    public PedidoResposta enviar(@PathVariable UUID unidadeId, @PathVariable int ano, @PathVariable int trimestre) {
        var pedido = service.enviarPedido(unidadeId, ano, trimestre);
        var itens = service.itensDoPedido(unidadeId, ano, trimestre).stream()
                .map(i -> new ItemPedidoResposta(i.grupoId(), i.nomeSala(), i.quantidadeSugerida(), i.quantidadeFinal(),
                        i.ajustadaManualmente())).toList();
        return new PedidoResposta(pedido.getStatus(), itens);
    }
}
