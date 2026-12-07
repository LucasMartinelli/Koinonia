package org.koinonia.relatorios.internal.app;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.ContaAutenticada;
import org.koinonia.identidade.api.Papel;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.koinonia.relatorios.internal.domain.RelatorioEmitido;
import org.koinonia.relatorios.internal.domain.RelatorioEmitidoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Relatórios formais e circulação. A emissão registra a peça com tipo, parâmetros
 * e competência; a circulação leva ao superior imediato com conferência, recebimento
 * ou devolução — espelhando a disciplina da prestação de contas, porque relatório
 * de governo obedece à mesma higiene de custódia.
 */
@Service
@Transactional
public class RelatoriosApplicationService {

    /** Tipos homologados iniciais — o catálogo evolui com a decisão D-0031. */
    private static final List<String> TIPOS = List.of(
            "ROL_MEMBROS", "CADASTROS_INCOMPLETOS", "ANIVERSARIANTES",
            "LIVRO_CAIXA", "PENDENCIAS_CONCILIACAO", "RESUMO_PRESTACAO",
            "FREQUENCIA_EBD", "COBERTURA_RELATORIOS");

    private final RelatorioEmitidoRepository relatorios;
    private final EstruturaOperacoes estrutura;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;

    public RelatoriosApplicationService(RelatorioEmitidoRepository relatorios, EstruturaOperacoes estrutura,
                                        Autorizacao autorizacao, Auditoria auditoria) {
        this.relatorios = relatorios;
        this.estrutura = estrutura;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
    }

    public RelatorioEmitido emitir(UUID unidadeId, String tipo, String parametros, String competencia) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.TESOUREIRO, Papel.DIRIGENTE, Papel.ADMINISTRACAO);
        if (!TIPOS.contains(tipo)) {
            throw ErroDominio.validacao("tipo", "tipo de relatório não homologado");
        }
        var unidade = estrutura.consultarUnidade(unidadeId);
        var conta = autorizacao.contaAtual();
        var relatorio = relatorios.save(new RelatorioEmitido(unidade.organizacaoId(), tipo, unidadeId, parametros,
                competencia, conta.contaId()));
        auditoria.registrar(conta.contaId(), new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "RELATORIO_EMITIDO", "relatorio_emitido", relatorio.getId(), ResultadoAuditoria.SUCESSO);
        return relatorio;
    }

    public RelatorioEmitido enviar(UUID relatorioId) {
        var relatorio = exigir(relatorioId);
        autorizacao.exigirPapel(relatorio.getUnidadeId(), Papel.SECRETARIA, Papel.TESOUREIRO, Papel.DIRIGENTE,
                Papel.ADMINISTRACAO);
        relatorio.enviar();
        relatorios.save(relatorio);
        registrar("RELATORIO_ENVIADO", relatorio);
        return relatorio;
    }

    /** Conferência pelo superior imediato — a peça entra na mesa do revisor. */
    public RelatorioEmitido iniciarConferencia(UUID relatorioId) {
        var relatorio = exigir(relatorioId);
        exigirRevisor(relatorio.getUnidadeId());
        relatorio.iniciarConferencia();
        relatorios.save(relatorio);
        registrar("RELATORIO_EM_CONFERENCIA", relatorio);
        return relatorio;
    }

    public RelatorioEmitido receber(UUID relatorioId) {
        var relatorio = exigir(relatorioId);
        exigirRevisor(relatorio.getUnidadeId());
        relatorio.receber(autorizacao.contaAtual().contaId());
        relatorios.save(relatorio);
        registrar("RELATORIO_RECEBIDO", relatorio);
        return relatorio;
    }

    public RelatorioEmitido devolver(UUID relatorioId, String motivo) {
        var relatorio = exigir(relatorioId);
        exigirRevisor(relatorio.getUnidadeId());
        relatorio.devolver(motivo);
        relatorios.save(relatorio);
        registrar("RELATORIO_DEVOLVIDO", relatorio);
        return relatorio;
    }

    public RelatorioEmitido reemitir(UUID relatorioId) {
        var relatorio = exigir(relatorioId);
        autorizacao.exigirPapel(relatorio.getUnidadeId(), Papel.SECRETARIA, Papel.TESOUREIRO, Papel.DIRIGENTE,
                Papel.ADMINISTRACAO);
        relatorio.reemitir();
        relatorios.save(relatorio);
        registrar("RELATORIO_REEMITIDO", relatorio);
        return relatorio;
    }

    /**
     * Cobertura da subárvore: o que cada unidade emitiu/enviou no recorte.
     * É a visão de governo — quem deve prestar contas documentais e não prestou.
     */
    @Transactional(readOnly = true)
    public List<RelatorioEmitido> coberturaDaSubarvore(UUID unidadeId) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.TESOUREIRO, Papel.DIRIGENTE, Papel.ADMINISTRACAO);
        var escopo = new ArrayList<>(estrutura.unidadesSubordinadas(unidadeId));
        escopo.add(unidadeId);
        return relatorios.findByUnidadeIdInAndStatusIn(escopo,
                List.of("EMITIDO", "ENVIADO", "EM_CONFERENCIA", "RECEBIDO", "DEVOLVIDO"));
    }

    @Transactional(readOnly = true)
    public List<RelatorioEmitido> daUnidade(UUID unidadeId) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.TESOUREIRO, Papel.DIRIGENTE, Papel.ADMINISTRACAO);
        return relatorios.findByUnidadeIdOrderByEmitidoEmDesc(unidadeId);
    }

    private void exigirRevisor(UUID unidadeId) {
        ContaAutenticada conta = autorizacao.contaAtual();
        var superior = estrutura.unidadeSuperiorImediata(unidadeId).orElse(null);
        boolean autorizado = superior != null
                ? conta.temQualquerConcessaoEm(superior, Papel.SECRETARIA, Papel.TESOUREIRO, Papel.DIRIGENTE,
                Papel.ADMINISTRACAO)
                : conta.temQualquerConcessaoEm(unidadeId, Papel.ADMINISTRACAO);
        if (!autorizado) {
            throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO, "revisão exige concessão na superior imediata");
        }
    }

    private void registrar(String acao, RelatorioEmitido relatorio) {
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(null, relatorio.getUnidadeId(), null),
                acao, "relatorio_emitido", relatorio.getId(), ResultadoAuditoria.SUCESSO);
    }

    private RelatorioEmitido exigir(UUID relatorioId) {
        return relatorios.findById(relatorioId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.RELATORIO_NAO_ENCONTRADO));
    }
}
