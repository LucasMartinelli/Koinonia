package org.koinonia.secretaria.internal.app;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.grupos.api.GruposOperacoes;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.Papel;
import org.koinonia.nomeacoes.api.NomeacoesOperacoes;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.koinonia.pessoas.api.PessoasOperacoes;
import org.koinonia.secretaria.api.SolicitacoesOperacoes;
import org.koinonia.secretaria.internal.domain.Solicitacao;
import org.koinonia.secretaria.internal.domain.SolicitacaoRepository;
import org.koinonia.secretaria.internal.domain.SolicitacaoTrilha;
import org.koinonia.secretaria.internal.domain.SolicitacaoTrilhaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Workflow de solicitações com custódia decisória. Pipelines por tipo:
 *
 * - TRANSFERENCIA_MEMBRO: TRIAGEM_ORIGEM → ACEITE_DESTINO. O vínculo só muda no
 *   aceite — junto encerram participações e nomeações da origem, com histórico.
 * - INDICACAO_MINISTERIO: CONFERENCIA_LOCAL → PARECER_SETORIAL → REGISTRO_MINISTERIO.
 * - SOLICITACAO_DOCUMENTO: TRIAGEM_ORIGEM — aprovação simples na unidade.
 *
 * Custódia é regra de alçada, não de visibilidade: supervisores enxergam a fila
 * das subordinadas, mas só age quem detém a custódia da etapa.
 */
@Service
@Transactional
public class SolicitacoesApplicationService implements SolicitacoesOperacoes {

    private final SolicitacaoRepository solicitacoes;
    private final SolicitacaoTrilhaRepository trilhas;
    private final EstruturaOperacoes estrutura;
    private final PessoasOperacoes pessoas;
    private final GruposOperacoes grupos;
    private final NomeacoesOperacoes nomeacoes;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;

    public SolicitacoesApplicationService(SolicitacaoRepository solicitacoes, SolicitacaoTrilhaRepository trilhas,
                                          EstruturaOperacoes estrutura, PessoasOperacoes pessoas,
                                          GruposOperacoes grupos, NomeacoesOperacoes nomeacoes,
                                          Autorizacao autorizacao, Auditoria auditoria) {
        this.solicitacoes = solicitacoes;
        this.trilhas = trilhas;
        this.estrutura = estrutura;
        this.pessoas = pessoas;
        this.grupos = grupos;
        this.nomeacoes = nomeacoes;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
    }

    /** Etapas de cada pipeline, em ordem — a última conclui quando aprovada. */
    private List<String> pipeline(String tipo) {
        return switch (tipo) {
            case "TRANSFERENCIA_MEMBRO" -> List.of("TRIAGEM_ORIGEM", "ACEITE_DESTINO");
            case "INDICACAO_MINISTERIO" -> List.of("CONFERENCIA_LOCAL", "PARECER_SETORIAL", "REGISTRO_MINISTERIO");
            case "SOLICITACAO_DOCUMENTO" -> List.of("TRIAGEM_ORIGEM");
            default -> throw ErroDominio.validacao("tipo", "tipo de solicitação não suportado");
        };
    }

    /** Custódia de uma etapa: origem, destino ou o nível ancestral correspondente. */
    private UUID custodiaDaEtapa(String etapa, UUID origemId, UUID destinoId) {
        return switch (etapa) {
            case "TRIAGEM_ORIGEM", "CONFERENCIA_LOCAL" -> origemId;
            case "ACEITE_DESTINO" -> {
                if (destinoId == null) {
                    throw ErroDominio.validacao("unidadeDestinoId", "transferência exige unidade de destino");
                }
                yield destinoId;
            }
            case "PARECER_SETORIAL" -> ancestralPorNivel(origemId, "SEDE_SETORIAL", "SEDE_MINISTERIO");
            case "REGISTRO_MINISTERIO" -> ancestralPorNivel(origemId, "SEDE_MINISTERIO", null);
            default -> throw ErroDominio.de(CodigoErro.SOLICITACAO_FORA_DO_FLUXO, "etapa desconhecida: " + etapa);
        };
    }

    /** Primeiro ancestral com o nível operacional pedido; fallback ao nível seguinte quando o setor não existe. */
    private UUID ancestralPorNivel(UUID unidadeId, String nivel, String fallback) {
        UUID ministerio = null;
        UUID setorial = null;
        for (UUID ancestral : estrutura.unidadesSuperiores(unidadeId)) {
            var info = estrutura.consultarUnidade(ancestral);
            if (setorial == null && "SEDE_SETORIAL".equals(info.nivelOperacional())) {
                setorial = ancestral;
            }
            if ("SEDE_MINISTERIO".equals(info.nivelOperacional())) {
                ministerio = ancestral;
            }
        }
        UUID resultado = "SEDE_SETORIAL".equals(nivel) ? setorial : ministerio;
        if (resultado == null && fallback != null) {
            resultado = "SEDE_MINISTERIO".equals(fallback) ? ministerio : setorial;
        }
        if (resultado == null) {
            throw ErroDominio.de(CodigoErro.SOLICITACAO_FORA_DO_FLUXO,
                    "hierarquia sem nível " + nivel + " acima de " + unidadeId);
        }
        return resultado;
    }

    public Solicitacao criar(String tipo, UUID pessoaId, UUID unidadeOrigemId, UUID unidadeDestinoId, String detalhe) {
        autorizacao.exigirPapel(unidadeOrigemId, Papel.SECRETARIA, Papel.DIRIGENTE, Papel.ADMINISTRACAO);
        var etapas = pipeline(tipo);
        if (solicitacoes.existsByPessoaIdAndTipoAndStatus(pessoaId, tipo, "ABERTA")) {
            throw ErroDominio.de(CodigoErro.SOLICITACAO_DUPLICADA)
                    .comDetalhe("pessoaId", pessoaId.toString());
        }
        // a pessoa precisa ter vínculo vigente na origem — não se tramita sobre quem já saiu
        if (!pessoas.unidadesVinculadas(pessoaId).contains(unidadeOrigemId)) {
            throw ErroDominio.de(CodigoErro.SEM_VINCULO_VIGENTE)
                    .comDetalhe("pessoaId", pessoaId.toString());
        }
        var origem = estrutura.consultarUnidade(unidadeOrigemId);
        var etapaInicial = etapas.get(0);
        var custodia = custodiaDaEtapa(etapaInicial, unidadeOrigemId, unidadeDestinoId);
        var conta = autorizacao.contaAtual();
        var solicitacao = solicitacoes.save(new Solicitacao(origem.organizacaoId(), tipo, pessoaId, unidadeOrigemId,
                unidadeDestinoId, etapaInicial, custodia, detalhe, conta.contaId()));
        trilhas.save(new SolicitacaoTrilha(solicitacao.getId(), conta.contaId(), unidadeOrigemId, "CRIACAO",
                etapaInicial, detalhe));
        auditoria.registrar(conta.contaId(), new ContextoInstitucional(origem.organizacaoId(), unidadeOrigemId, null),
                "SOLICITACAO_CRIADA", "solicitacao", solicitacao.getId(), ResultadoAuditoria.SUCESSO);
        return solicitacao;
    }

    /** Aprova a etapa corrente — avança o pipeline ou conclui disparando os efeitos. */
    public Solicitacao aprovar(UUID solicitacaoId, String parecer) {
        var solicitacao = exigir(solicitacaoId);
        exigirCustodia(solicitacao);
        var conta = autorizacao.contaAtual();
        var etapas = pipeline(solicitacao.getTipo());
        int indice = etapas.indexOf(solicitacao.getEtapa());
        if (indice < 0) {
            throw ErroDominio.de(CodigoErro.SOLICITACAO_FORA_DO_FLUXO, "etapa desconhecida: " + solicitacao.getEtapa());
        }
        boolean ultima = indice == etapas.size() - 1;
        if (ultima) {
            solicitacao.concluir();
        } else {
            var proxima = etapas.get(indice + 1);
            solicitacao.avancar(proxima, custodiaDaEtapa(proxima, solicitacao.getUnidadeOrigemId(),
                    solicitacao.getUnidadeDestinoId()));
        }
        solicitacoes.save(solicitacao);
        trilhas.save(new SolicitacaoTrilha(solicitacaoId, conta.contaId(), solicitacao.getCustodiaUnidadeId(),
                ultima ? "APROVACAO_FINAL" : "APROVACAO", solicitacao.getEtapa(), parecer));
        auditoria.registrar(conta.contaId(),
                new ContextoInstitucional(solicitacao.getOrganizacaoId(), solicitacao.getCustodiaUnidadeId(), null),
                ultima ? "SOLICITACAO_CONCLUIDA" : "SOLICITACAO_APROVADA", "solicitacao", solicitacaoId,
                ResultadoAuditoria.SUCESSO);
        if (ultima) {
            aplicarEfeitosDaConclusao(solicitacao);
        }
        return solicitacao;
    }

    /**
     * Efeitos organizacionais da conclusão — na mesma transação do ato final.
     * Transferência: vínculo muda e participações/nomeações da origem encerram.
     */
    private void aplicarEfeitosDaConclusao(Solicitacao solicitacao) {
        if (!"TRANSFERENCIA_MEMBRO".equals(solicitacao.getTipo())) {
            return;
        }
        var hoje = LocalDate.now();
        pessoas.efetivarMudancaDeVinculo(solicitacao.getPessoaId(), solicitacao.getUnidadeOrigemId(),
                solicitacao.getUnidadeDestinoId(), null, hoje);
        grupos.encerrarParticipacoesDaPessoaNaUnidade(solicitacao.getPessoaId(), solicitacao.getUnidadeOrigemId(), hoje);
        nomeacoes.encerrarNomeacoesDaPessoaNaUnidade(solicitacao.getPessoaId(), solicitacao.getUnidadeOrigemId(), hoje);
    }

    /** Devolução ao início do pipeline com parecer — a origem corrige ou cancela. */
    public Solicitacao devolver(UUID solicitacaoId, String parecer) {
        var solicitacao = exigir(solicitacaoId);
        exigirCustodia(solicitacao);
        var conta = autorizacao.contaAtual();
        var etapas = pipeline(solicitacao.getTipo());
        solicitacao.devolver(etapas.get(0), custodiaDaEtapa(etapas.get(0), solicitacao.getUnidadeOrigemId(),
                solicitacao.getUnidadeDestinoId()), parecer);
        solicitacoes.save(solicitacao);
        trilhas.save(new SolicitacaoTrilha(solicitacaoId, conta.contaId(), solicitacao.getCustodiaUnidadeId(),
                "DEVOLUCAO", solicitacao.getEtapa(), parecer));
        auditoria.registrar(conta.contaId(),
                new ContextoInstitucional(solicitacao.getOrganizacaoId(), solicitacao.getCustodiaUnidadeId(), null),
                "SOLICITACAO_DEVOLVIDA", "solicitacao", solicitacaoId, ResultadoAuditoria.SUCESSO);
        return solicitacao;
    }

    /** Recusa terminal com parecer — o trâmite morre aqui; recomeçar é solicitação nova. */
    public Solicitacao recusar(UUID solicitacaoId, String parecer) {
        var solicitacao = exigir(solicitacaoId);
        exigirCustodia(solicitacao);
        var conta = autorizacao.contaAtual();
        solicitacao.recusar(parecer);
        solicitacoes.save(solicitacao);
        trilhas.save(new SolicitacaoTrilha(solicitacaoId, conta.contaId(), solicitacao.getCustodiaUnidadeId(),
                "RECUSA", solicitacao.getEtapa(), parecer));
        auditoria.registrar(conta.contaId(),
                new ContextoInstitucional(solicitacao.getOrganizacaoId(), solicitacao.getCustodiaUnidadeId(), null),
                "SOLICITACAO_RECUSADA", "solicitacao", solicitacaoId, ResultadoAuditoria.SUCESSO);
        return solicitacao;
    }

    /** Cancelamento pela origem — desistência do trâmite enquanto aberto. */
    public Solicitacao cancelar(UUID solicitacaoId) {
        var solicitacao = exigir(solicitacaoId);
        autorizacao.exigirPapel(solicitacao.getUnidadeOrigemId(), Papel.SECRETARIA, Papel.DIRIGENTE, Papel.ADMINISTRACAO);
        var conta = autorizacao.contaAtual();
        solicitacao.cancelar();
        solicitacoes.save(solicitacao);
        trilhas.save(new SolicitacaoTrilha(solicitacaoId, conta.contaId(), solicitacao.getUnidadeOrigemId(),
                "CANCELAMENTO", solicitacao.getEtapa(), null));
        auditoria.registrar(conta.contaId(),
                new ContextoInstitucional(solicitacao.getOrganizacaoId(), solicitacao.getUnidadeOrigemId(), null),
                "SOLICITACAO_CANCELADA", "solicitacao", solicitacaoId, ResultadoAuditoria.SUCESSO);
        return solicitacao;
    }

    /** Fila de custódia da unidade — o que está na caneta dela agora. */
    @Transactional(readOnly = true)
    public List<Solicitacao> filaDaUnidade(UUID unidadeId) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.DIRIGENTE, Papel.ADMINISTRACAO);
        return solicitacoes.findByCustodiaUnidadeIdAndStatus(unidadeId, "ABERTA");
    }

    /** Solicitações abertas originadas na unidade — acompanhamento do que já saiu da caneta. */
    @Transactional(readOnly = true)
    public List<Solicitacao> abertasDaOrigem(UUID unidadeId) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.DIRIGENTE, Papel.ADMINISTRACAO);
        return solicitacoes.findByUnidadeOrigemIdAndStatus(unidadeId, "ABERTA");
    }

    @Transactional(readOnly = true)
    public Solicitacao consultarCompleta(UUID solicitacaoId) {
        return exigir(solicitacaoId);
    }

    /** Custódia é regra de alçada: só age quem detém a caneta da etapa atual. */
    private void exigirCustodia(Solicitacao solicitacao) {
        if (!solicitacao.aberta()) {
            throw ErroDominio.de(CodigoErro.SOLICITACAO_ENCERRADA)
                    .comDetalhe("statusAtual", solicitacao.getStatus());
        }
        autorizacao.exigirPapel(solicitacao.getCustodiaUnidadeId(), Papel.SECRETARIA, Papel.DIRIGENTE,
                Papel.ADMINISTRACAO);
    }

    private Solicitacao exigir(UUID solicitacaoId) {
        return solicitacoes.findById(solicitacaoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.SOLICITACAO_NAO_ENCONTRADA));
    }

    @Override
    public boolean temSolicitacaoAberta(UUID pessoaId, String tipo) {
        return solicitacoes.existsByPessoaIdAndTipoAndStatus(pessoaId, tipo, "ABERTA");
    }

    @Override
    public boolean temSolicitacaoConcluida(UUID pessoaId, String tipo) {
        return solicitacoes.existsByPessoaIdAndTipoAndStatus(pessoaId, tipo, "CONCLUIDA");
    }

    @Override
    @Transactional(readOnly = true)
    public SolicitacaoInfo consultar(UUID solicitacaoId) {
        var s = exigir(solicitacaoId);
        return new SolicitacaoInfo(s.getId(), s.getTipo(), s.getPessoaId(), s.getUnidadeOrigemId(),
                s.getUnidadeDestinoId(), s.getStatus(), s.getEtapa(), s.getCustodiaUnidadeId(), s.getDetalhe(),
                s.getCriadoEm());
    }

    @Override
    @Transactional(readOnly = true)
    public List<TrilhaInfo> trilha(UUID solicitacaoId) {
        return trilhas.findBySolicitacaoIdOrderByCriadoEm(solicitacaoId).stream()
                .map(t -> new TrilhaInfo(t.getAcao(), t.getEtapa(), t.getUnidadeId(), t.getParecer(), t.getCriadoEm()))
                .toList();
    }
}
