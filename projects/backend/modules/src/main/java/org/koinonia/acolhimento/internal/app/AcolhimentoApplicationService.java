package org.koinonia.acolhimento.internal.app;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.koinonia.acolhimento.internal.domain.Acolhimento;
import org.koinonia.acolhimento.internal.domain.AcolhimentoRepository;
import org.koinonia.acolhimento.internal.domain.Encaminhamento;
import org.koinonia.acolhimento.internal.domain.EncaminhamentoRepository;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.grupos.api.GruposOperacoes;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.Papel;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Acolhimento de visitantes — funil pré-cadastral com passagens (contatos,
 * visitas, notas pastorais) e encaminhamentos a coletivos. Integração ao rol
 * nunca é automática: é decisão secretarial posterior, fora deste funil.
 */
@Service
@Transactional
public class AcolhimentoApplicationService {

    private final AcolhimentoRepository acolhimentos;
    private final EncaminhamentoRepository encaminhamentos;
    private final GruposOperacoes grupos;
    private final EstruturaOperacoes estrutura;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;
    private final JdbcTemplate jdbc;

    public AcolhimentoApplicationService(AcolhimentoRepository acolhimentos, EncaminhamentoRepository encaminhamentos,
                                         GruposOperacoes grupos, EstruturaOperacoes estrutura,
                                         Autorizacao autorizacao, Auditoria auditoria, JdbcTemplate jdbc) {
        this.acolhimentos = acolhimentos;
        this.encaminhamentos = encaminhamentos;
        this.grupos = grupos;
        this.estrutura = estrutura;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
        this.jdbc = jdbc;
    }

    private void exigirAcolhimento(UUID unidadeId) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.DIRIGENTE, Papel.ADMINISTRACAO, Papel.LIDER);
    }

    public Acolhimento registrar(UUID unidadeId, String nome, String telefone, String origem,
                                 LocalDate primeiroContatoEm, String observacao) {
        exigirAcolhimento(unidadeId);
        if (nome == null || nome.isBlank()) {
            throw ErroDominio.validacao("nome", "nome da pessoa acolhida é obrigatório");
        }
        var unidade = estrutura.consultarUnidade(unidadeId);
        var conta = autorizacao.contaAtual();
        var acolhimento = acolhimentos.save(new Acolhimento(unidade.organizacaoId(), unidadeId, nome.trim(),
                telefone, origem, primeiroContatoEm != null ? primeiroContatoEm : LocalDate.now(), observacao,
                conta.contaId()));
        auditoria.registrar(conta.contaId(), new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "ACOLHIDA_REGISTRADA", "pessoa_acolhida", acolhimento.getId(), ResultadoAuditoria.SUCESSO);
        return acolhimento;
    }

    /** Passagem: contato, visita ou nota de acompanhamento — linha do tempo do cuidado. */
    public void registrarPassagem(UUID acolhimentoId, String tipo, String anotacao) {
        var acolhimento = exigir(acolhimentoId);
        exigirAcolhimento(acolhimento.getUnidadeId());
        var conta = autorizacao.contaAtual();
        jdbc.update("insert into passagem_acolhimento (id, pessoa_acolhida_id, tipo, anotacao, registrado_por, criado_em)"
                        + " values (?, ?, ?, ?, ?, ?)",
                UUID.randomUUID(), acolhimentoId, tipo, anotacao, conta.contaId(), Instant.now());
        if ("NOVO".equals(acolhimento.getEstagio())) {
            acolhimento.moverPara("EM_ACOMPANHAMENTO");
            acolhimentos.save(acolhimento);
        }
    }

    /** Encaminha a coletivo ou departamento — o estágio acompanha o encaminhamento. */
    public Encaminhamento encaminhar(UUID acolhimentoId, UUID grupoId, String departamento) {
        var acolhimento = exigir(acolhimentoId);
        exigirAcolhimento(acolhimento.getUnidadeId());
        if (grupoId != null) {
            var coletivo = grupos.exigirColetivo(grupoId);
            if (!coletivo.unidadeId().equals(acolhimento.getUnidadeId())) {
                throw ErroDominio.validacao("grupoId", "o coletivo precisa ser da mesma Igreja da pessoa acolhida");
            }
        }
        var conta = autorizacao.contaAtual();
        var encaminhamento = encaminhamentos.save(new Encaminhamento(acolhimentoId, grupoId, departamento,
                conta.contaId()));
        acolhimento.moverPara("ENCAMINHADO");
        acolhimentos.save(acolhimento);
        auditoria.registrar(conta.contaId(),
                new ContextoInstitucional(acolhimento.getOrganizacaoId(), acolhimento.getUnidadeId(), null),
                "ACOLHIDA_ENCAMINHADA", "encaminhamento_acolhimento", encaminhamento.getId(),
                ResultadoAuditoria.SUCESSO);
        return encaminhamento;
    }

    /** Resposta do coletivo: aceite, devolução com parecer ou integração efetiva. */
    public Encaminhamento responder(UUID encaminhamentoId, String novoStatus, String parecer) {
        var encaminhamento = encaminhamentos.findById(encaminhamentoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.ENCAMINHAMENTO_NAO_ENCONTRADO));
        if (!List.of("ACEITO", "DEVOLVIDO", "INTEGRADO").contains(novoStatus)) {
            throw ErroDominio.validacao("status", "resposta deve ser ACEITO, DEVOLVIDO ou INTEGRADO");
        }
        if ("DEVOLVIDO".equals(novoStatus) && (parecer == null || parecer.isBlank())) {
            throw ErroDominio.validacao("parecer", "devolução exige parecer");
        }
        var acolhimento = exigir(encaminhamento.getPessoaAcolhidaId());
        exigirAcolhimento(acolhimento.getUnidadeId());
        encaminhamento.responder(novoStatus, parecer);
        encaminhamentos.save(encaminhamento);
        if ("INTEGRADO".equals(novoStatus)) {
            acolhimento.moverPara("INTEGRADO");
            acolhimentos.save(acolhimento);
        }
        return encaminhamento;
    }

    @Transactional(readOnly = true)
    public List<Acolhimento> daUnidade(UUID unidadeId) {
        exigirAcolhimento(unidadeId);
        return acolhimentos.findByUnidadeIdOrderByCriadoEmDesc(unidadeId);
    }

    @Transactional(readOnly = true)
    public List<Encaminhamento> encaminhamentosPendentes(UUID grupoId) {
        var coletivo = grupos.exigirColetivo(grupoId);
        exigirAcolhimento(coletivo.unidadeId());
        return encaminhamentos.findByGrupoIdAndStatus(grupoId, "PENDENTE");
    }

    private Acolhimento exigir(UUID acolhimentoId) {
        return acolhimentos.findById(acolhimentoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.ACOLHIDA_NAO_ENCONTRADA));
    }
}
