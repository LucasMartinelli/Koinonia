package org.koinonia.tesouraria.internal.app;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.ContaAutenticada;
import org.koinonia.identidade.api.Papel;
import org.koinonia.ministerial.api.ConfigMinisterialPort;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.koinonia.tesouraria.internal.domain.FechamentoMensal;
import org.koinonia.tesouraria.internal.domain.FechamentoMensalRepository;
import org.koinonia.tesouraria.internal.domain.Lancamento;
import org.koinonia.tesouraria.internal.domain.LancamentoRepository;
import org.koinonia.tesouraria.internal.infra.TravaMesFechamento;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Casos de uso da tesouraria. Regras centrais:
 *
 * - quem opera a tesouraria é o TESOUREIRO da unidade — dirigente supervisiona
 *   sem lançar, administração governa sem operar caixa;
 * - a competência congela quando enviada, em conferência ou homologada;
 * - devolução exige motivo e reabre a competência para correção;
 * - recebimento não é homologação — homologar exige segundo fator;
 * - repasses internos nascem pareados numa única transação e nunca contam
 *   como receita na consolidação hierárquica;
 * - quem recebe/devolve/homologa é a tesouraria da unidade superior IMEDIATA —
 *   a unidade nunca revisa a própria prestação.
 */
@Service
@Transactional
public class TesourariaApplicationService {

    /** Categorias de sistema dos repasses internos — não são escolha do usuário nem pacote ministerial. */
    public static final String CATEGORIA_REPASSE_ENVIADO = "REPASSE_ENVIADO";
    public static final String CATEGORIA_REPASSE_RECEBIDO = "REPASSE_RECEBIDO";

    private final LancamentoRepository lancamentos;
    private final FechamentoMensalRepository fechamentos;
    private final EstruturaOperacoes estrutura;
    private final ConfigMinisterialPort ministerial;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;
    private final TravaMesFechamento travaMes;

    public TesourariaApplicationService(LancamentoRepository lancamentos, FechamentoMensalRepository fechamentos,
                                        EstruturaOperacoes estrutura, ConfigMinisterialPort ministerial,
                                        Autorizacao autorizacao, Auditoria auditoria, TravaMesFechamento travaMes) {
        this.lancamentos = lancamentos;
        this.fechamentos = fechamentos;
        this.estrutura = estrutura;
        this.ministerial = ministerial;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
        this.travaMes = travaMes;
    }

    /**
     * Registra lançamento em competência gravável. O fechamento nasce por preguiça
     * no primeiro lançamento do mês — a tesouraria não precisa de cerimônia prévia.
     */
    public Lancamento registrar(UUID unidadeId, String tipo, String categoria, long valorCentavos,
                                LocalDate data, String descricao, String comprovanteChave, String contaFinanceira) {
        autorizacao.exigirPapel(unidadeId, Papel.TESOUREIRO);
        validarCategoria(categoria);
        validarTipoEValor(tipo, valorCentavos);
        if (data == null) {
            throw ErroDominio.validacao("dataLancamento", "data do lançamento é obrigatória");
        }
        var unidade = estrutura.consultarUnidade(unidadeId);
        exigirCaixaProprio(unidade);
        travaMes.travar(unidadeId, data.getYear(), data.getMonthValue());
        var fechamento = fechamentoAberto(unidade, data.getYear(), data.getMonthValue());
        exigirCompetenciaGravavel(fechamento);
        var conta = autorizacao.contaAtual();
        var lancamento = new Lancamento(unidade.organizacaoId(), unidadeId, tipo, categoria, valorCentavos,
                data, descricao, comprovanteChave, conta.contaId());
        lancamento.definirContaFinanceira(contaFinanceira);
        lancamentos.save(lancamento);
        auditoria.registrar(conta.contaId(), new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "LANCAMENTO_REGISTRADO", "lancamento_financeiro", lancamento.getId(), ResultadoAuditoria.SUCESSO);
        return lancamento;
    }

    /** Edição cadastral: mudança em valor/categoria/data reinicia a conciliação. Ambas as competências (origem e destino da data) precisam estar graváveis. */
    public Lancamento editar(UUID lancamentoId, String tipo, String categoria, long valorCentavos,
                             LocalDate data, String descricao, String comprovanteChave, String contaFinanceira) {
        var lancamento = exigirLancamento(lancamentoId);
        autorizacao.exigirPapel(lancamento.getUnidadeId(), Papel.TESOUREIRO);
        validarCategoria(categoria);
        validarTipoEValor(tipo, valorCentavos);
        if (lancamento.isMovimentoInterno()) {
            throw ErroDominio.de(CodigoErro.PRESTACAO_FORA_DO_FLUXO,
                    "repasse interno não se edita — estorne o par e registre novamente");
        }
        travaMes.travar(lancamento.getUnidadeId(), lancamento.getDataLancamento().getYear(),
                lancamento.getDataLancamento().getMonthValue());
        exigirCompetenciaGravavel(exigirFechamento(lancamento.getUnidadeId(), lancamento.getDataLancamento()));
        if (!data.equals(lancamento.getDataLancamento())) {
            travaMes.travar(lancamento.getUnidadeId(), data.getYear(), data.getMonthValue());
            exigirCompetenciaGravavel(exigirFechamento(lancamento.getUnidadeId(), data));
        }
        lancamento.editar(tipo, categoria, valorCentavos, data, descricao, comprovanteChave, contaFinanceira);
        lancamentos.save(lancamento);
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(lancamento.getOrganizacaoId(), lancamento.getUnidadeId(), null),
                "LANCAMENTO_EDITADO", "lancamento_financeiro", lancamento.getId(), ResultadoAuditoria.SUCESSO);
        return lancamento;
    }

    /** Conciliação/desconciliação manual — a tesouraria confere com o extrato da conta. */
    public Lancamento conciliar(UUID lancamentoId, boolean conciliado) {
        var lancamento = exigirLancamento(lancamentoId);
        autorizacao.exigirPapel(lancamento.getUnidadeId(), Papel.TESOUREIRO);
        travaMes.travar(lancamento.getUnidadeId(), lancamento.getDataLancamento().getYear(),
                lancamento.getDataLancamento().getMonthValue());
        exigirCompetenciaGravavel(exigirFechamento(lancamento.getUnidadeId(), lancamento.getDataLancamento()));
        var conta = autorizacao.contaAtual();
        if (conciliado) {
            lancamento.conciliar(conta.contaId());
        } else {
            lancamento.desconciliar();
        }
        lancamentos.save(lancamento);
        auditoria.registrar(conta.contaId(),
                new ContextoInstitucional(lancamento.getOrganizacaoId(), lancamento.getUnidadeId(), null),
                conciliado ? "LANCAMENTO_CONCILIADO" : "LANCAMENTO_DESCONCILIADO",
                "lancamento_financeiro", lancamento.getId(), ResultadoAuditoria.SUCESSO);
        return lancamento;
    }

    /**
     * Estorno com motivo obrigatório. Repasse interno estorna os dois lados na
     * mesma transação — o par é um único evento econômico; se o outro lado estiver
     * em competência congelada, o estorno inteiro é recusado.
     */
    public Lancamento estornar(UUID lancamentoId, String motivo) {
        var lancamento = exigirLancamento(lancamentoId);
        autorizacao.exigirPapel(lancamento.getUnidadeId(), Papel.TESOUREIRO);
        travaMes.travar(lancamento.getUnidadeId(), lancamento.getDataLancamento().getYear(),
                lancamento.getDataLancamento().getMonthValue());
        exigirCompetenciaGravavel(exigirFechamento(lancamento.getUnidadeId(), lancamento.getDataLancamento()));
        var conta = autorizacao.contaAtual();
        lancamento.estornar(conta.contaId(), motivo);
        lancamentos.save(lancamento);

        if (lancamento.getLancamentoParId() != null) {
            var par = exigirLancamento(lancamento.getLancamentoParId());
            travaMes.travar(par.getUnidadeId(), par.getDataLancamento().getYear(), par.getDataLancamento().getMonthValue());
            exigirCompetenciaGravavel(exigirFechamento(par.getUnidadeId(), par.getDataLancamento()));
            if (!par.estornado()) {
                par.estornar(conta.contaId(), motivo);
                lancamentos.save(par);
            }
        }
        auditoria.registrar(conta.contaId(),
                new ContextoInstitucional(lancamento.getOrganizacaoId(), lancamento.getUnidadeId(), null),
                "LANCAMENTO_ESTORNADO", "lancamento_financeiro", lancamento.getId(), ResultadoAuditoria.SUCESSO);
        return lancamento;
    }

    /**
     * Repasse interno pareado: saída na origem, entrada no destino, numa única
     * transação. Só entre unidade e sua superior imediata — igreja com sua sede
     * setorial, sede setorial com a sede do ministério. Ambas precisam de caixa
     * próprio; os dois lados nascem pendentes e cada tesouraria concilia o seu.
     */
    public ParRepasse registrarRepasse(UUID origemId, UUID destinoId, long valorCentavos,
                                       LocalDate data, String descricao) {
        if (origemId.equals(destinoId)) {
            throw ErroDominio.validacao("destinoId", "origem e destino do repasse precisam ser unidades diferentes");
        }
        autorizacao.exigirPapel(origemId, Papel.TESOUREIRO);
        if (valorCentavos <= 0) {
            throw ErroDominio.validacao("valorCentavos", "valor deve ser positivo, em centavos");
        }
        if (data == null) {
            throw ErroDominio.validacao("dataLancamento", "data do repasse é obrigatória");
        }
        var origem = estrutura.consultarUnidade(origemId);
        var destino = estrutura.consultarUnidade(destinoId);
        exigirCaixaProprio(origem);
        exigirCaixaProprio(destino);
        if (!origem.organizacaoId().equals(destino.organizacaoId())) {
            throw ErroDominio.de(CodigoErro.REPASSE_FORA_DA_HIERARQUIA, "organizações distintas");
        }
        var superiorDaOrigem = estrutura.unidadeSuperiorImediata(origemId).orElse(null);
        var superiorDoDestino = estrutura.unidadeSuperiorImediata(destinoId).orElse(null);
        boolean hierarquico = destinoId.equals(superiorDaOrigem) || origemId.equals(superiorDoDestino);
        if (!hierarquico) {
            throw ErroDominio.de(CodigoErro.REPASSE_FORA_DA_HIERARQUIA,
                    "origem " + origemId + " destino " + destinoId + " sem relação direta")
                    .comDetalhe("unidadeOrigem", origemId.toString())
                    .comDetalhe("unidadeDestino", destinoId.toString());
        }
        travaMes.travar(origemId, data.getYear(), data.getMonthValue());
        exigirCompetenciaGravavel(fechamentoAberto(origem, data.getYear(), data.getMonthValue()));
        travaMes.travar(destinoId, data.getYear(), data.getMonthValue());
        exigirCompetenciaGravavel(fechamentoAberto(destino, data.getYear(), data.getMonthValue()));

        var conta = autorizacao.contaAtual();
        var saida = new Lancamento(origem.organizacaoId(), origemId, "SAIDA", CATEGORIA_REPASSE_ENVIADO,
                valorCentavos, data, descricao, null, conta.contaId());
        var entrada = new Lancamento(destino.organizacaoId(), destinoId, "ENTRADA", CATEGORIA_REPASSE_RECEBIDO,
                valorCentavos, data, descricao, null, conta.contaId());
        lancamentos.save(saida);
        lancamentos.save(entrada);
        saida.marcarComoMovimentoInterno(entrada.getId());
        entrada.marcarComoMovimentoInterno(saida.getId());
        lancamentos.save(saida);
        lancamentos.save(entrada);
        auditoria.registrar(conta.contaId(), new ContextoInstitucional(origem.organizacaoId(), origemId, null),
                "REPASSE_REGISTRADO", "lancamento_financeiro", saida.getId(), ResultadoAuditoria.SUCESSO);
        return new ParRepasse(saida, entrada);
    }

    /**
     * Envia a prestação do mês ao superior. Exige zero pendências de conciliação —
     * fechar o mês com lançamento por conferir é recusado. A competência congela.
     */
    public FechamentoMensal enviar(UUID unidadeId, int ano, int mes) {
        autorizacao.exigirPapel(unidadeId, Papel.TESOUREIRO);
        exigirMesValido(ano, mes);
        travaMes.travar(unidadeId, ano, mes);
        var fechamento = fechamentos.findByUnidadeIdAndAnoAndMes(unidadeId, ano, mes)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.FECHAMENTO_NAO_ENCONTRADO));
        var inicio = LocalDate.of(ano, mes, 1);
        long pendentes = lancamentos.contarPendentes(unidadeId, inicio, inicio.plusMonths(1).minusDays(1));
        if (pendentes > 0) {
            throw ErroDominio.de(CodigoErro.PRESTACAO_COM_PENDENCIAS, "pendentes: " + pendentes)
                    .comDetalhe("pendencias", pendentes);
        }
        fechamento.enviar();
        fechamentos.save(fechamento);
        var unidade = estrutura.consultarUnidade(unidadeId);
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "PRESTACAO_ENVIADA", "fechamento_mensal", fechamento.getId(), ResultadoAuditoria.SUCESSO);
        return fechamento;
    }

    /** Recebimento pelo superior: ciência física da prestação — não é homologação. */
    public FechamentoMensal receber(UUID unidadeId, int ano, int mes, Long valorRecebidoCentavos) {
        exigirMesValido(ano, mes);
        travaMes.travar(unidadeId, ano, mes);
        var fechamento = fechamentos.findByUnidadeIdAndAnoAndMes(unidadeId, ano, mes)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.FECHAMENTO_NAO_ENCONTRADO));
        var conta = autorizacao.contaAtual();
        exigirRevisor(conta, unidadeId);
        fechamento.receber(conta.contaId(), valorRecebidoCentavos);
        fechamentos.save(fechamento);
        var unidade = estrutura.consultarUnidade(unidadeId);
        auditoria.registrar(conta.contaId(), new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "PRESTACAO_RECEBIDA", "fechamento_mensal", fechamento.getId(), ResultadoAuditoria.SUCESSO);
        return fechamento;
    }

    /** Devolução com motivo — a competência reabre para correção e reenvio. */
    public FechamentoMensal devolver(UUID unidadeId, int ano, int mes, String motivo) {
        exigirMesValido(ano, mes);
        travaMes.travar(unidadeId, ano, mes);
        var fechamento = fechamentos.findByUnidadeIdAndAnoAndMes(unidadeId, ano, mes)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.FECHAMENTO_NAO_ENCONTRADO));
        var conta = autorizacao.contaAtual();
        exigirRevisor(conta, unidadeId);
        fechamento.devolver(conta.contaId(), motivo);
        fechamentos.save(fechamento);
        var unidade = estrutura.consultarUnidade(unidadeId);
        auditoria.registrar(conta.contaId(), new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "PRESTACAO_DEVOLVIDA", "fechamento_mensal", fechamento.getId(), ResultadoAuditoria.SUCESSO);
        return fechamento;
    }

    /** Homologação — ato terminal do revisor, com segundo fator obrigatório. */
    public FechamentoMensal homologar(UUID unidadeId, int ano, int mes) {
        exigirMesValido(ano, mes);
        travaMes.travar(unidadeId, ano, mes);
        var fechamento = fechamentos.findByUnidadeIdAndAnoAndMes(unidadeId, ano, mes)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.FECHAMENTO_NAO_ENCONTRADO));
        var conta = autorizacao.contaAtual();
        exigirRevisor(conta, unidadeId);
        autorizacao.exigirSegundoFator();
        fechamento.homologar(conta.contaId());
        fechamentos.save(fechamento);
        var unidade = estrutura.consultarUnidade(unidadeId);
        auditoria.registrar(conta.contaId(), new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "PRESTACAO_HOMOLOGADA", "fechamento_mensal", fechamento.getId(), ResultadoAuditoria.SUCESSO);
        return fechamento;
    }

    /**
     * Revisor é a tesouraria/secretaria da superior IMEDIATA — nunca a própria
     * unidade nem um ancestral distante. Sede sem superior é revisada pela
     * administração local (colegiado).
     */
    private void exigirRevisor(ContaAutenticada conta, UUID unidadeId) {
        var superiorImediata = estrutura.unidadeSuperiorImediata(unidadeId).orElse(null);
        boolean autorizado;
        if (superiorImediata != null) {
            autorizado = conta.temQualquerConcessaoEm(superiorImediata,
                    Papel.TESOUREIRO, Papel.SECRETARIA, Papel.ADMINISTRACAO);
        } else {
            autorizado = conta.temQualquerConcessaoEm(unidadeId, Papel.ADMINISTRACAO);
        }
        if (!autorizado) {
            throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO,
                    "revisão exige concessão na unidade superior imediata — unidade " + unidadeId);
        }
    }

    @Transactional(readOnly = true)
    public List<Lancamento> lancamentosDoMes(UUID unidadeId, int ano, int mes) {
        autorizacao.exigirPapel(unidadeId, Papel.TESOUREIRO, Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE);
        exigirMesValido(ano, mes);
        var inicio = LocalDate.of(ano, mes, 1);
        return lancamentos.findByUnidadeIdAndDataLancamentoBetween(unidadeId, inicio, inicio.plusMonths(1).minusDays(1));
    }

    @Transactional(readOnly = true)
    public FechamentoMensal consultarFechamento(UUID unidadeId, int ano, int mes) {
        autorizacao.exigirPapel(unidadeId, Papel.TESOUREIRO, Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE);
        exigirMesValido(ano, mes);
        return fechamentos.findByUnidadeIdAndAnoAndMes(unidadeId, ano, mes)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.FECHAMENTO_NAO_ENCONTRADO));
    }

    /**
     * Consolidado hierárquico do mês: a unidade e toda a sua subárvore, quebrado por
     * unidade e por categoria. Movimentos internos e estornados nunca entram no
     * cômputo — repasse entre unidades da mesma organização não é receita.
     */
    @Transactional(readOnly = true)
    public Consolidado consolidado(UUID unidadeId, int ano, int mes) {
        autorizacao.exigirPapel(unidadeId, Papel.TESOUREIRO, Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE);
        exigirMesValido(ano, mes);
        var escopo = new ArrayList<>(estrutura.unidadesSubordinadas(unidadeId));
        escopo.add(unidadeId);
        var inicio = LocalDate.of(ano, mes, 1);
        var fim = inicio.plusMonths(1).minusDays(1);
        var statusFechamentos = fechamentos.findByUnidadeIdInAndAnoAndMes(escopo, ano, mes);

        var porUnidade = new LinkedHashMap<UUID, long[]>();
        long entradas = 0;
        long saidas = 0;
        for (Object[] linha : lancamentos.somarPorUnidadeETipo(escopo, inicio, fim)) {
            var par = porUnidade.computeIfAbsent((UUID) linha[0], k -> new long[2]);
            long valor = ((Number) linha[2]).longValue();
            if ("ENTRADA".equals(linha[1])) {
                par[0] += valor;
                entradas += valor;
            } else {
                par[1] += valor;
                saidas += valor;
            }
        }
        var porCategoria = new LinkedHashMap<String, long[]>();
        for (Object[] linha : lancamentos.somarPorCategoriaETipo(escopo, inicio, fim)) {
            var par = porCategoria.computeIfAbsent((String) linha[0], k -> new long[2]);
            long valor = ((Number) linha[2]).longValue();
            if ("ENTRADA".equals(linha[1])) {
                par[0] += valor;
            } else {
                par[1] += valor;
            }
        }
        var resumoFechamentos = statusFechamentos.stream()
                .map(f -> new FechamentoResumo(f.getUnidadeId(), f.getStatus())).toList();
        return new Consolidado(unidadeId, ano, mes, entradas, saidas, entradas - saidas, porUnidade, porCategoria,
                resumoFechamentos);
    }

    private void exigirCaixaProprio(EstruturaOperacoes.UnidadeInfo unidade) {
        if (!unidade.operacional()) {
            throw ErroDominio.de(CodigoErro.PRESTACAO_FORA_DO_FLUXO,
                    "unidade sem caixa próprio não registra movimento financeiro")
                    .comDetalhe("unidadeId", unidade.id().toString());
        }
    }

    private void exigirCompetenciaGravavel(FechamentoMensal fechamento) {
        if (!fechamento.aberto()) {
            throw ErroDominio.de(CodigoErro.PRESTACAO_TRAVADA,
                    "mês " + fechamento.getMes() + "/" + fechamento.getAno() + " com status " + fechamento.getStatus())
                    .comDetalhe("statusAtual", fechamento.getStatus());
        }
    }

    private FechamentoMensal fechamentoAberto(EstruturaOperacoes.UnidadeInfo unidade, int ano, int mes) {
        return fechamentos.findByUnidadeIdAndAnoAndMes(unidade.id(), ano, mes)
                .orElseGet(() -> fechamentos.save(new FechamentoMensal(unidade.organizacaoId(), unidade.id(), ano, mes)));
    }

    private FechamentoMensal exigirFechamento(UUID unidadeId, LocalDate data) {
        return fechamentos.findByUnidadeIdAndAnoAndMes(unidadeId, data.getYear(), data.getMonthValue())
                .orElseThrow(() -> ErroDominio.de(CodigoErro.FECHAMENTO_NAO_ENCONTRADO));
    }

    private Lancamento exigirLancamento(UUID lancamentoId) {
        return lancamentos.findById(lancamentoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.LANCAMENTO_NAO_ENCONTRADO));
    }

    private void validarTipoEValor(String tipo, long valorCentavos) {
        if (!"ENTRADA".equals(tipo) && !"SAIDA".equals(tipo)) {
            throw ErroDominio.validacao("tipo", "tipo deve ser ENTRADA ou SAIDA");
        }
        if (valorCentavos <= 0) {
            throw ErroDominio.validacao("valorCentavos", "valor deve ser positivo, em centavos");
        }
    }

    private void validarCategoria(String categoria) {
        var configuradas = ministerial.configuracao().categoriasFinanceiras();
        if (configuradas != null && !configuradas.isEmpty() && !configuradas.contains(categoria)) {
            throw ErroDominio.de(CodigoErro.CATEGORIA_NAO_CONFIGURADA, "categoria: " + categoria)
                    .comDetalhe("categoria", categoria);
        }
    }

    private static void exigirMesValido(int ano, int mes) {
        if (mes < 1 || mes > 12) {
            throw ErroDominio.validacao("mes", "mês deve estar entre 1 e 12");
        }
        if (ano < 2000 || ano > 2100) {
            throw ErroDominio.validacao("ano", "ano fora do intervalo suportado");
        }
    }

    public record ParRepasse(Lancamento saida, Lancamento entrada) {
    }

    public record Consolidado(UUID unidadeId, int ano, int mes, long entradasCentavos, long saidasCentavos,
                              long saldoCentavos, Map<UUID, long[]> porUnidade, Map<String, long[]> porCategoria,
                              List<FechamentoResumo> fechamentos) {
    }

    public record FechamentoResumo(UUID unidadeId, String status) {
    }
}
