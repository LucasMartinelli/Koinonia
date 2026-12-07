package org.koinonia.secretaria.internal.app;

import jakarta.persistence.EntityManager;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.Papel;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.koinonia.secretaria.internal.domain.Documento;
import org.koinonia.secretaria.internal.domain.DocumentoRepository;
import org.koinonia.secretaria.internal.domain.SolicitacaoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Emissão documental com matriz por tipo. A matriz inicial homologada define,
 * por tipo documental: quem emite (nível da unidade), se exige solicitação
 * concluída, validade em dias e prefixo de numeração. Numeração é sequencial
 * por tipo/unidade/ano sob lock de linha — nunca há salto nem duplicidade
 * mesmo com emissões concorrentes.
 */
@Service
@Transactional
public class DocumentosApplicationService {

    /**
     * Matriz documental inicial homologada. Não é tudo-local nem tudo-superior:
     * cartas e certidões de membro são da igreja local; ata de batismo é peça do
     * organizador territorial (Sede Setorial). Evolui para configuração ministerial
     * quando a decisão D-0003 fechar o catálogo completo.
     */
    private static final Map<String, TipoDocumental> MATRIZ = Map.of(
            "CARTA_TRANSFERENCIA", new TipoDocumental("IGREJA", true, 60, "CT"),
            "CARTA_APRESENTACAO", new TipoDocumental("IGREJA", false, 60, "CA"),
            "DECLARACAO_MEMBRO", new TipoDocumental("IGREJA", false, null, "DM"),
            "CERTIDAO_BATISMO", new TipoDocumental("IGREJA", false, null, "CB"),
            "CERTIFICADO_BATISMO", new TipoDocumental("IGREJA", false, null, "CF"),
            "ATA_BATISMO", new TipoDocumental("SEDE_SETORIAL", false, null, "AB"));

    private record TipoDocumental(String nivelEmissor, boolean exigeSolicitacao, Integer validadeDias,
                                  String prefixo) {
    }

    private final DocumentoRepository documentos;
    private final SolicitacaoRepository solicitacoes;
    private final EstruturaOperacoes estrutura;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;
    private final EntityManager em;

    public DocumentosApplicationService(DocumentoRepository documentos, SolicitacaoRepository solicitacoes,
                                        EstruturaOperacoes estrutura, Autorizacao autorizacao, Auditoria auditoria,
                                        EntityManager em) {
        this.documentos = documentos;
        this.solicitacoes = solicitacoes;
        this.estrutura = estrutura;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
        this.em = em;
    }

    public static boolean tipoConhecido(String tipo) {
        return MATRIZ.containsKey(tipo);
    }

    /**
     * Emissão: valida a matriz (emissor competente, solicitação quando exigida),
     * numera na sequência tipo/unidade/ano e grava numa única transação.
     */
    public Documento emitir(String tipo, UUID pessoaId, UUID unidadeId, String referencia, UUID solicitacaoId) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.DIRIGENTE, Papel.ADMINISTRACAO);
        var tipoDoc = MATRIZ.get(tipo);
        if (tipoDoc == null) {
            throw ErroDominio.validacao("tipo", "tipo documental desconhecido");
        }
        var unidade = estrutura.consultarUnidade(unidadeId);
        exigirEmissorCompetente(tipoDoc, unidade);
        if (tipoDoc.exigeSolicitacao()) {
            boolean concluida = solicitacaoId != null
                    && solicitacoes.findById(solicitacaoId)
                    .map(s -> "CONCLUIDA".equals(s.getStatus()) && s.getPessoaId().equals(pessoaId))
                    .orElse(false);
            if (!concluida) {
                throw ErroDominio.de(CodigoErro.DOCUMENTO_BLOQUEADO, "tipo: " + tipo)
                        .comDetalhe("tipo", tipo);
            }
        }
        var conta = autorizacao.contaAtual();
        int ano = LocalDate.now().getYear();
        int numero = proximoNumero(unidadeId, tipo, ano);
        String formatado = tipoDoc.prefixo() + "-" + ano + "-" + String.format("%04d", numero);
        var validade = tipoDoc.validadeDias() == null ? null : LocalDate.now().plusDays(tipoDoc.validadeDias());
        var documento = documentos.save(new Documento(unidade.organizacaoId(), tipo, numero, ano, formatado,
                pessoaId, unidadeId, solicitacaoId, null, 1, referencia, conta.contaId(), validade));
        auditoria.registrar(conta.contaId(), new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "DOCUMENTO_EMITIDO", "documento", documento.getId(), ResultadoAuditoria.SUCESSO);
        return documento;
    }

    /**
     * Segunda via: documento novo vinculado à origem, mesma numeração com via
     * incrementada — o original é intocável e a cadeia de vias é explícita.
     */
    public Documento segundaVia(UUID documentoOrigemId) {
        var origem = documentos.findById(documentoOrigemId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.DOCUMENTO_NAO_ENCONTRADO));
        autorizacao.exigirPapel(origem.getUnidadeId(), Papel.SECRETARIA, Papel.DIRIGENTE, Papel.ADMINISTRACAO);
        if (!"EMITIDO".equals(origem.getStatus())) {
            throw ErroDominio.de(CodigoErro.DOCUMENTO_JA_EMITIDO, "documento não emitido não gera via")
                    .comDetalhe("statusAtual", origem.getStatus());
        }
        var tipoDoc = MATRIZ.get(origem.getTipo());
        var raiz = origem.getDocumentoOrigemId() == null ? origem.getId() : origem.getDocumentoOrigemId();
        int novaVia = origem.getVia() + 1;
        String formatado = tipoDoc.prefixo() + "-" + origem.getAno() + "-"
                + String.format("%04d", origem.getNumero()) + "-V" + novaVia;
        var conta = autorizacao.contaAtual();
        var copia = documentos.save(new Documento(origem.getOrganizacaoId() != null ? origem.getOrganizacaoId() : null,
                origem.getTipo(), origem.getNumero(), origem.getAno(), formatado, origem.getPessoaId(),
                origem.getUnidadeId(), origem.getSolicitacaoId(), raiz, novaVia, origem.getReferencia(),
                conta.contaId(), origem.getValidoAte()));
        auditoria.registrar(conta.contaId(),
                new ContextoInstitucional(copia.getOrganizacaoId(), origem.getUnidadeId(), null),
                "DOCUMENTO_SEGUNDA_VIA", "documento", copia.getId(), ResultadoAuditoria.SUCESSO);
        return copia;
    }

    @Transactional(readOnly = true)
    public List<Documento> documentosDaPessoa(UUID pessoaId, UUID unidadeId) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.DIRIGENTE, Papel.ADMINISTRACAO);
        return documentos.findByPessoaIdOrderByEmitidoEmDesc(pessoaId);
    }

    @Transactional(readOnly = true)
    public List<Documento> documentosDaUnidade(UUID unidadeId) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.DIRIGENTE, Papel.ADMINISTRACAO);
        return documentos.findByUnidadeIdOrderByEmitidoEmDesc(unidadeId);
    }

    private void exigirEmissorCompetente(TipoDocumental tipoDoc, EstruturaOperacoes.UnidadeInfo unidade) {
        var nivel = unidade.nivelOperacional();
        boolean competente = switch (tipoDoc.nivelEmissor()) {
            // igreja operacional emite as peças locais — sedes são igrejas operacionais
            case "IGREJA" -> unidade.operacional();
            case "SEDE_SETORIAL" -> "SEDE_SETORIAL".equals(nivel) || "SEDE_MINISTERIO".equals(nivel);
            case "SEDE_MINISTERIO" -> "SEDE_MINISTERIO".equals(nivel);
            default -> false;
        };
        if (!competente) {
            throw ErroDominio.de(CodigoErro.DOCUMENTO_EMISSOR_INCOMPATIVEL,
                    "nivel " + nivel + " não emite " + tipoDoc.nivelEmissor())
                    .comDetalhe("unidadeNivel", nivel);
        }
    }

    /**
     * Sequência por tipo/unidade/ano com lock de linha: a linha nasce preguiçosa
     * e o incremento acontece sob select-for-update na mesma transação da emissão.
     */
    private int proximoNumero(UUID unidadeId, String tipo, int ano) {
        em.createNativeQuery("insert into documento_numeracao (unidade_id, tipo, ano, proximo) values (?, ?, ?, 1) "
                + "on conflict do nothing")
                .setParameter(1, unidadeId).setParameter(2, tipo).setParameter(3, ano).executeUpdate();
        var atual = (Number) em.createNativeQuery(
                "select proximo from documento_numeracao where unidade_id = ? and tipo = ? and ano = ? for update")
                .setParameter(1, unidadeId).setParameter(2, tipo).setParameter(3, ano).getSingleResult();
        int numero = atual.intValue();
        em.createNativeQuery("update documento_numeracao set proximo = proximo + 1 "
                + "where unidade_id = ? and tipo = ? and ano = ?")
                .setParameter(1, unidadeId).setParameter(2, tipo).setParameter(3, ano).executeUpdate();
        return numero;
    }
}
