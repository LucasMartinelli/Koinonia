package org.koinonia.tesouraria.internal.app;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.identidade.api.Autorizacao;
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
 * Casos de uso da tesouraria. A regra central da prestação de contas hierárquica:
 * a unidade registra e presta; quem aprova é a tesouraria/secretaria de uma unidade
 * SUPERIOR — nunca a própria. Lançamentos de mês prestado ou aprovado são imutáveis,
 * e a trava é verificada antes de qualquer escrita, dentro da mesma transação.
 */
@Service
@Transactional
public class TesourariaApplicationService {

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
     * Registra lançamento no mês aberto. O fechamento nasce por preguiça no primeiro
     * lançamento do mês — a secretaria não precisa de cerimônia prévia. Mês prestado
     * ou aprovado recusa escrita: é a trava de integridade da prestação.
     */
    public Lancamento registrar(UUID unidadeId, String tipo, String categoria, long valorCentavos,
                                LocalDate data, String descricao, String comprovanteChave) {
        autorizacao.exigirPapel(unidadeId, Papel.TESOUREIRO, Papel.SECRETARIA, Papel.ADMINISTRACAO);
        validarCategoria(categoria);
        if (!"ENTRADA".equals(tipo) && !"SAIDA".equals(tipo)) {
            throw ErroDominio.validacao("tipo", "tipo deve ser ENTRADA ou SAIDA");
        }
        if (valorCentavos <= 0) {
            throw ErroDominio.validacao("valorCentavos", "valor deve ser positivo, em centavos");
        }
        if (data == null) {
            throw ErroDominio.validacao("dataLancamento", "data do lançamento é obrigatória");
        }
        var unidade = estrutura.consultarUnidade(unidadeId);
        // trava consultiva antes de qualquer leitura: cobre inclusive a criação
        // preguiçosa do fechamento, que lock de linha nenhum alcançaria
        travaMes.travar(unidadeId, data.getYear(), data.getMonthValue());
        var fechamento = fechamentoAberto(unidade, data.getYear(), data.getMonthValue());
        if (!fechamento.aberto()) {
            throw ErroDominio.de(CodigoErro.FECHAMENTO_NAO_ABERTO,
                    "mês " + fechamento.getMes() + "/" + fechamento.getAno() + " já prestado — lançamentos travados");
        }
        var conta = autorizacao.contaAtual();
        var lancamento = new Lancamento(unidade.organizacaoId(), unidadeId, tipo, categoria, valorCentavos,
                data, descricao, comprovanteChave, conta.contaId());
        lancamentos.save(lancamento);
        auditoria.registrar(conta.contaId(), new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "LANCAMENTO_REGISTRADO", "lancamento_financeiro", lancamento.getId(), ResultadoAuditoria.SUCESSO);
        return lancamento;
    }

    private FechamentoMensal fechamentoAberto(EstruturaOperacoes.UnidadeInfo unidade, int ano, int mes) {
        return fechamentos.findByUnidadeIdAndAnoAndMes(unidade.id(), ano, mes)
                .orElseGet(() -> fechamentos.save(new FechamentoMensal(unidade.organizacaoId(), unidade.id(), ano, mes)));
    }

    private void validarCategoria(String categoria) {
        var configuradas = ministerial.configuracao().categoriasFinanceiras();
        if (configuradas != null && !configuradas.isEmpty() && !configuradas.contains(categoria)) {
            throw ErroDominio.de(CodigoErro.CATEGORIA_NAO_CONFIGURADA, "categoria: " + categoria)
                    .comDetalhe("categoria", categoria);
        }
    }

    /** Ano/mês chegam como inteiros soltos de path/query — inválidos viram 422, nunca 500. */
    private static void exigirMesValido(int ano, int mes) {
        if (mes < 1 || mes > 12) {
            throw ErroDominio.validacao("mes", "mês deve estar entre 1 e 12");
        }
        if (ano < 2000 || ano > 2100) {
            throw ErroDominio.validacao("ano", "ano fora do intervalo suportado");
        }
    }

    /** Presta o mês: trava os lançamentos. Idempotente por estado — represtar é conflito. */
    public FechamentoMensal prestar(UUID unidadeId, int ano, int mes) {
        autorizacao.exigirPapel(unidadeId, Papel.TESOUREIRO, Papel.SECRETARIA, Papel.ADMINISTRACAO);
        exigirMesValido(ano, mes);
        travaMes.travar(unidadeId, ano, mes);
        var fechamento = fechamentos.findByUnidadeIdAndAnoAndMes(unidadeId, ano, mes)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.FECHAMENTO_NAO_ENCONTRADO));
        fechamento.prestar();
        fechamentos.save(fechamento);
        var unidade = estrutura.consultarUnidade(unidadeId);
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "FECHAMENTO_PRESTADO", "fechamento_mensal", fechamento.getId(), ResultadoAuditoria.SUCESSO);
        return fechamento;
    }

    /**
     * Aprova o fechamento prestado. A regra hierárquica central: quem aprova é a
     * tesouraria/secretaria de uma unidade ANCESTRAL — a unidade nunca aprova a
     * própria prestação. Sede (sem ancestrais) é aprovada por ADMINISTRACAO local.
     */
    public FechamentoMensal aprovar(UUID unidadeId, int ano, int mes) {
        exigirMesValido(ano, mes);
        travaMes.travar(unidadeId, ano, mes);
        var fechamento = fechamentos.findByUnidadeIdAndAnoAndMes(unidadeId, ano, mes)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.FECHAMENTO_NAO_ENCONTRADO));
        var conta = autorizacao.contaAtual();
        var superiores = estrutura.unidadesSuperiores(unidadeId);
        boolean autorizadoEmSuperior = superiores.stream().anyMatch(sup ->
                conta.temQualquerConcessaoEm(sup, Papel.TESOUREIRO, Papel.SECRETARIA, Papel.ADMINISTRACAO));
        boolean sedeSemSuperior = superiores.isEmpty()
                && conta.temQualquerConcessaoEm(unidadeId, Papel.ADMINISTRACAO);
        if (!autorizadoEmSuperior && !sedeSemSuperior) {
            throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO,
                    "A aprovação exige concessão em unidade superior — a unidade não aprova a própria prestação");
        }
        autorizacao.exigirSegundoFator();
        fechamento.aprovar(conta.contaId());
        fechamentos.save(fechamento);
        var unidade = estrutura.consultarUnidade(unidadeId);
        auditoria.registrar(conta.contaId(), new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "FECHAMENTO_APROVADO", "fechamento_mensal", fechamento.getId(), ResultadoAuditoria.SUCESSO);
        return fechamento;
    }

    @Transactional(readOnly = true)
    public List<Lancamento> lancamentosDoMes(UUID unidadeId, int ano, int mes) {
        autorizacao.exigirPapel(unidadeId, Papel.TESOUREIRO, Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE);
        exigirMesValido(ano, mes);
        var inicio = LocalDate.of(ano, mes, 1);
        return lancamentos.findByUnidadeIdAndDataLancamentoBetween(unidadeId, inicio, inicio.plusMonths(1).minusDays(1));
    }

    /**
     * Consolidado hierárquico do mês: a unidade e toda a sua subárvore, quebrado por
     * unidade e por categoria. É a visão que a Sede Setorial tem das igrejas e a Sede do Ministério
     * tem do ministério inteiro — leitura pura, sem denormalização.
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

        // agregação no banco: GROUP BY unidade/categoria em vez de varrer lançamentos na memória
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

    /**
     * Consolidado: arrays [entradas, saidas] em centavos por unidade e por categoria.
     * Arrays em vez de records aqui porque o mapa é dinâmico por chave ministerial.
     */
    public record Consolidado(UUID unidadeId, int ano, int mes, long entradasCentavos, long saidasCentavos,
                              long saldoCentavos, Map<UUID, long[]> porUnidade, Map<String, long[]> porCategoria,
                              List<FechamentoResumo> fechamentos) {
    }

    public record FechamentoResumo(UUID unidadeId, String status) {
    }
}
