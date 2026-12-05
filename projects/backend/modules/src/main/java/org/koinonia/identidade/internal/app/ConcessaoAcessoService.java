package org.koinonia.identidade.internal.app;

import java.time.LocalDate;
import java.util.UUID;
import org.koinonia.identidade.api.Abrangencia;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.ContaAutenticada;
import org.koinonia.identidade.api.EstruturaInstitucionalPort;
import org.koinonia.identidade.api.Papel;
import org.koinonia.identidade.internal.domain.Concessao;
import org.koinonia.identidade.internal.domain.ConcessaoRepository;
import org.koinonia.identidade.internal.domain.ContaAcessoRepository;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Ciclo de vida das concessões: conceder, renovar e revogar com matriz de delegação,
 * MFA e auditoria. A avaliação hierárquica vem inteira de Autorizacao — nenhuma
 * regra de abrangência é duplicada aqui.
 */
@Service
@Transactional
public class ConcessaoAcessoService {

    private final ConcessaoRepository concessaoRepository;
    private final ContaAcessoRepository contaRepository;
    private final EstruturaInstitucionalPort estrutura;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;

    public ConcessaoAcessoService(ConcessaoRepository concessaoRepository, ContaAcessoRepository contaRepository,
                                  EstruturaInstitucionalPort estrutura, Autorizacao autorizacao, Auditoria auditoria) {
        this.concessaoRepository = concessaoRepository;
        this.contaRepository = contaRepository;
        this.estrutura = estrutura;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
    }

    public record ConcessaoResultado(UUID id, UUID contaId, String papel, UUID unidadeId, String departamento,
                                     String abrangencia, LocalDate inicioVigencia, LocalDate fimVigencia) {
        static ConcessaoResultado de(Concessao c) {
            return new ConcessaoResultado(c.getId(), c.getContaId(), c.getPapel().name(), c.getUnidadeId(),
                    c.getDepartamento(), c.getAbrangencia().name(), c.getInicioVigencia(), c.getFimVigencia());
        }
    }

    public ConcessaoResultado conceder(UUID contaId, Papel papel, UUID unidadeId, String departamento,
                                       Abrangencia abrangencia, LocalDate inicioVigencia, LocalDate fimVigencia) {
        autorizacao.exigirSegundoFator();
        abrangencia = abrangencia == null ? Abrangencia.SOMENTE_UNIDADE : abrangencia;
        validarConcessao(papel, abrangencia, inicioVigencia, fimVigencia);
        // lock da conta serializa concessões concorrentes — a checagem de duplicata
        // read-then-insert passa a ser segura sem constraint parcial impossível no banco
        contaRepository.buscarParaAtualizar(contaId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.CONTA_NAO_ENCONTRADA));
        var unidadeDestino = estrutura.consultarUnidade(unidadeId);
        if (!"ATIVA".equals(unidadeDestino.situacao())) {
            throw ErroDominio.de(CodigoErro.UNIDADE_INATIVA);
        }
        exigirDelegacao(papel, unidadeId, abrangencia);

        boolean duplicada = concessaoRepository.findByContaId(contaId).stream()
                .anyMatch(c -> c.getPapel() == papel && c.getUnidadeId().equals(unidadeId)
                        && java.util.Objects.equals(c.getDepartamento(), departamento)
                        && c.vigenteEm(LocalDate.now()));
        if (duplicada) {
            throw ErroDominio.de(CodigoErro.CONCESSAO_DUPLICADA);
        }
        Concessao concessao = concessaoRepository.saveAndFlush(new Concessao(contaId, unidadeId, departamento, papel,
                abrangencia, inicioVigencia, fimVigencia));
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidadeDestino.organizacaoId(), unidadeId, departamento),
                "CONCESSAO_CRIADA", "concessao", concessao.getId(), ResultadoAuditoria.SUCESSO);
        return ConcessaoResultado.de(concessao);
    }

    public ConcessaoResultado renovar(UUID concessaoId, LocalDate novoFimVigencia) {
        autorizacao.exigirSegundoFator();
        Concessao concessao = concessaoRepository.findById(concessaoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.CONCESSAO_NAO_ENCONTRADA));
        if (concessao.getRevogadoEm() != null) {
            throw ErroDominio.de(CodigoErro.CONCESSAO_REVOGADA);
        }
        if (novoFimVigencia == null) {
            throw ErroDominio.validacao("fimVigencia", "o novo fim de vigência é obrigatório");
        }
        validarConcessao(concessao.getPapel(), concessao.getAbrangencia(), concessao.getInicioVigencia(), novoFimVigencia);
        exigirDelegacao(concessao.getPapel(), concessao.getUnidadeId(), concessao.getAbrangencia());
        concessao.renovar(novoFimVigencia);
        var unidade = estrutura.consultarUnidade(concessao.getUnidadeId());
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), concessao.getUnidadeId(), concessao.getDepartamento()),
                "CONCESSAO_RENOVADA", "concessao", concessao.getId(), ResultadoAuditoria.SUCESSO);
        return ConcessaoResultado.de(concessaoRepository.saveAndFlush(concessao));
    }

    public ConcessaoResultado revogar(UUID concessaoId, LocalDate fimVigencia) {
        autorizacao.exigirSegundoFator();
        Concessao concessao = concessaoRepository.findById(concessaoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.CONCESSAO_NAO_ENCONTRADA));
        exigirDelegacao(concessao.getPapel(), concessao.getUnidadeId(), concessao.getAbrangencia());
        LocalDate fim = fimVigencia == null ? LocalDate.now() : fimVigencia;
        if (fim.isBefore(concessao.getInicioVigencia())) {
            throw ErroDominio.validacao("fimVigencia", "o fim de vigência não pode ser anterior ao início");
        }
        concessao.revogar(fim, autorizacao.contaAtual().contaId());
        var unidade = estrutura.consultarUnidade(concessao.getUnidadeId());
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), concessao.getUnidadeId(), concessao.getDepartamento()),
                "CONCESSAO_REVOGADA", "concessao", concessao.getId(), ResultadoAuditoria.SUCESSO);
        return ConcessaoResultado.de(concessaoRepository.saveAndFlush(concessao));
    }

    private void validarConcessao(Papel papel, Abrangencia abrangencia, LocalDate inicio, LocalDate fim) {
        if (papel == null || inicio == null) {
            throw ErroDominio.validacao("papel", "papel e início de vigência são obrigatórios");
        }
        if (papel == Papel.MEMBRO) {
            throw ErroDominio.de(CodigoErro.MEMBRO_NAO_CONCEDIVEL);
        }
        if (fim != null && fim.isBefore(inicio)) {
            throw ErroDominio.validacao("fimVigencia", "o fim de vigência não pode ser anterior ao início");
        }
        if (papel == Papel.SUPORTE && fim == null) {
            throw ErroDominio.validacao("fimVigencia", "concessão de suporte exige fim de vigência");
        }
        if (papel == Papel.LIDER && abrangencia == Abrangencia.UNIDADE_E_SUBORDINADAS) {
            throw ErroDominio.de(CodigoErro.LIDER_SEM_ABRANGENCIA);
        }
    }

    /**
     * Matriz de delegação. A negação é auditada em transação independente: tentativa
     * de concessão sem delegação é evento de segurança e não pode ser desfeita pelo
     * rollback da transação de negócio que termina em erro.
     */
    private void exigirDelegacao(Papel papel, UUID unidadeId, Abrangencia abrangencia) {
        ContaAutenticada ator = autorizacao.contaAtual();
        boolean permitido;
        if (papel == Papel.LIDER) {
            permitido = abrangencia != Abrangencia.UNIDADE_E_SUBORDINADAS
                    && autorizacao.temPapelHierarquico(ator, unidadeId, Papel.SECRETARIA, Papel.DIRIGENTE,
                    Papel.ADMINISTRACAO);
        } else if (papel == Papel.SECRETARIA && abrangencia != Abrangencia.UNIDADE_E_SUBORDINADAS) {
            permitido = autorizacao.temPapelHierarquico(ator, unidadeId, Papel.ADMINISTRACAO)
                    || ator.temConcessao(Papel.DIRIGENTE, unidadeId)
                    || autorizacao.temAbrangenciaAmplaSobre(ator, unidadeId, Papel.SECRETARIA);
        } else {
            permitido = autorizacao.temPapelHierarquico(ator, unidadeId, Papel.ADMINISTRACAO);
        }
        if (!permitido) {
            var unidade = estrutura.consultarUnidade(unidadeId);
            auditoria.registrarEventoIndependente(ator.contaId(),
                    new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                    "CONCESSAO_NEGADA", "unidade", unidadeId, ResultadoAuditoria.NEGADO);
            throw ErroDominio.de(CodigoErro.PAPEL_NAO_DELEGAVEL);
        }
    }
}
