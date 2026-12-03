package org.koinonia.estrutura.internal.web;

import java.util.List;
import java.util.UUID;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.estrutura.api.EstruturaOperacoes.UnidadeInfo;
import org.koinonia.identidade.api.Autorizacao;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Consulta da estrutura institucional. Dados estruturais de baixa sensibilidade —
 * exigem autenticação, e o refinamento por escopo de concessão evolui com o backoffice.
 */
@RestController
@RequestMapping("/api/v1/unidades")
public class UnidadesController {

    private final EstruturaOperacoes estrutura;
    private final Autorizacao autorizacao;

    public UnidadesController(EstruturaOperacoes estrutura, Autorizacao autorizacao) {
        this.estrutura = estrutura;
        this.autorizacao = autorizacao;
    }

    @GetMapping
    public List<UnidadeResposta> listar(@RequestParam UUID organizacaoId) {
        autorizacao.contaAtual();
        return estrutura.unidadesDaOrganizacao(organizacaoId).stream().map(UnidadeResposta::de).toList();
    }

    @GetMapping("/{id}")
    public UnidadeResposta consultar(@PathVariable UUID id) {
        autorizacao.contaAtual();
        return UnidadeResposta.de(estrutura.consultarUnidade(id));
    }

    public record UnidadeResposta(UUID id, UUID organizacaoId, String tipo, String nome, String bairro,
                                  String cidade, String uf, String situacao) {
        static UnidadeResposta de(UnidadeInfo u) {
            return new UnidadeResposta(u.id(), u.organizacaoId(), u.tipo(), u.nome(), u.bairro(), u.cidade(),
                    u.uf(), u.situacao());
        }
    }
}
