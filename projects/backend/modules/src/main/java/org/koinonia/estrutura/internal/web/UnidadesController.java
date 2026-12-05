package org.koinonia.estrutura.internal.web;

import java.util.List;
import java.util.UUID;
import org.koinonia.estrutura.api.EstruturaOperacoes.UnidadeInfo;
import org.koinonia.estrutura.internal.app.UnidadesConsultaSeguraService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Consulta da estrutura institucional. A visibilidade exige pertença organizacional:
 * conta sem concessão vigente em unidade da organização não lê sua topologia —
 * regra aplicada no serviço, nunca delegada ao cliente.
 */
@RestController
@RequestMapping("/api/v1/unidades")
public class UnidadesController {

    private final UnidadesConsultaSeguraService consultaSegura;

    public UnidadesController(UnidadesConsultaSeguraService consultaSegura) {
        this.consultaSegura = consultaSegura;
    }

    @GetMapping
    public List<UnidadeResposta> listar(@RequestParam UUID organizacaoId) {
        return consultaSegura.listarVisiveis(organizacaoId).stream().map(UnidadeResposta::de).toList();
    }

    @GetMapping("/{id}")
    public UnidadeResposta consultar(@PathVariable UUID id) {
        return UnidadeResposta.de(consultaSegura.consultarVisivel(id));
    }

    public record UnidadeResposta(UUID id, UUID organizacaoId, String tipo, String nome, String bairro,
                                  String cidade, String uf, String situacao) {
        static UnidadeResposta de(UnidadeInfo u) {
            return new UnidadeResposta(u.id(), u.organizacaoId(), u.tipo(), u.nome(), u.bairro(), u.cidade(),
                    u.uf(), u.situacao());
        }
    }
}
