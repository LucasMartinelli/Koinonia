package org.koinonia.indicadores.internal.web;

import java.util.UUID;
import org.koinonia.grupos.api.EscalaConsultas;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.Papel;
import org.koinonia.importacao.api.ImportacaoConsultas;
import org.koinonia.pessoas.api.PessoasOperacoes;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Fila operacional de secretaria: o que precisa de ação na unidade, composto de
 * leituras publicadas pelos módulos de domínio. Nenhum acesso a internals alheios —
 * a composição é o motivo de existir deste módulo de leituras.
 */
@RestController
@RequestMapping("/api/v1/unidades")
public class SecretariaFilaController {

    private final EscalaConsultas escalaConsultas;
    private final ImportacaoConsultas importacaoConsultas;
    private final PessoasOperacoes pessoas;
    private final Autorizacao autorizacao;

    public SecretariaFilaController(EscalaConsultas escalaConsultas, ImportacaoConsultas importacaoConsultas,
                                    PessoasOperacoes pessoas, Autorizacao autorizacao) {
        this.escalaConsultas = escalaConsultas;
        this.importacaoConsultas = importacaoConsultas;
        this.pessoas = pessoas;
        this.autorizacao = autorizacao;
    }

    public record FilaResposta(UUID unidadeId, long atribuicoesPendentesResposta,
                               long lotesImportacaoAguardandoAprovacao, long cadastrosIncompletos) {
    }

    @GetMapping("/{unidadeId}/secretaria/fila")
    public FilaResposta fila(@PathVariable UUID unidadeId) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE);
        var pendencias = escalaConsultas.pendenciasDaUnidade(unidadeId);
        return new FilaResposta(unidadeId, pendencias.atribuicoesPendentes(),
                importacaoConsultas.lotesAguardandoAprovacao(unidadeId),
                pessoas.contarCadastrosIncompletos(unidadeId));
    }
}
