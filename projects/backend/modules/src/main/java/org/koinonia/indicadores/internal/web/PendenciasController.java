package org.koinonia.indicadores.internal.web;

import java.util.List;
import java.util.UUID;
import org.koinonia.grupos.api.EscalaConsultas;
import org.koinonia.grupos.api.EscalaConsultas.PendenciaPorGrupo;
import org.koinonia.grupos.api.EscalaConsultas.PendenciasEscala;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.Papel;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Indicador mínimo de pendências de escala por unidade. Compõe a leitura do
 * módulo de grupos pela interface pública — demonstra o caminho de consumo
 * entre módulos sem acesso a internals alheios.
 */
@RestController
@RequestMapping("/api/v1/unidades")
public class PendenciasController {

    private final EscalaConsultas escalaConsultas;
    private final Autorizacao autorizacao;

    public PendenciasController(EscalaConsultas escalaConsultas, Autorizacao autorizacao) {
        this.escalaConsultas = escalaConsultas;
        this.autorizacao = autorizacao;
    }

    @GetMapping("/{unidadeId}/indicadores/pendencias-escala")
    public PendenciasResposta pendencias(@PathVariable UUID unidadeId) {
        // indicador agregado da unidade inteira é leitura operacional — LIDER acompanha
        // seus próprios grupos pelos endpoints de escala, não por agregados de terceiros
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE);
        PendenciasEscala pendencias = escalaConsultas.pendenciasDaUnidade(unidadeId);
        return new PendenciasResposta(pendencias.unidadeId(), pendencias.escalasPublicadas(),
                pendencias.atribuicoesPendentes(), pendencias.atribuicoesConfirmadas(),
                pendencias.atribuicoesRecusadas(),
                pendencias.porGrupo().stream().map(GrupoResposta::de).toList());
    }

    public record PendenciasResposta(UUID unidadeId, long escalasPublicadas, long atribuicoesPendentes,
                                     long atribuicoesConfirmadas, long atribuicoesRecusadas,
                                     List<GrupoResposta> porGrupo) {
    }

    public record GrupoResposta(UUID grupoId, String grupoNome, long pendentes) {
        static GrupoResposta de(PendenciaPorGrupo g) {
            return new GrupoResposta(g.grupoId(), g.grupoNome(), g.pendentes());
        }
    }
}
