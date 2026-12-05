package org.koinonia.identidade.internal.app;

import java.util.UUID;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.EstruturaInstitucionalPort;
import org.koinonia.identidade.api.IdentityProviderPort;
import org.koinonia.identidade.internal.domain.ContaAcesso;
import org.koinonia.identidade.internal.domain.ContaAcessoRepository;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Ciclo de vida da conta depois da ativação: suspensão temporária, reativação e
 * encerramento definitivo. Invariantes:
 *
 * - gestão de acesso é sempre privilegiada: MFA do operador + escopo hierárquico
 *   sobre o titular, como em toda a fatia (spec F02);
 * - ninguém suspende nem encerra a própria conta — autoproteção contra lockout
 *   do único administrador disponível;
 * - suspensão/encerramento revogam as sessões no provedor dentro da transação de
 *   comando: falha do provedor aborta a operação (direção segura) — o backend já
 *   recusa conta não-ativa a cada requisição, então a revogação é endurecimento
 *   imediato, não a linha de defesa principal;
 * - encerramento é definitivo por desenho: não existe reativação de ENCERRADA.
 */
@Service
public class CicloVidaContaService {

    private final ContaAcessoRepository contaRepository;
    private final Autorizacao autorizacao;
    private final EstruturaInstitucionalPort estrutura;
    private final EscopoHierarquicoAcesso escopo;
    private final IdentityProviderPort identityProvider;
    private final Auditoria auditoria;

    public CicloVidaContaService(ContaAcessoRepository contaRepository, Autorizacao autorizacao,
                                 EstruturaInstitucionalPort estrutura, EscopoHierarquicoAcesso escopo,
                                 IdentityProviderPort identityProvider, Auditoria auditoria) {
        this.contaRepository = contaRepository;
        this.autorizacao = autorizacao;
        this.estrutura = estrutura;
        this.escopo = escopo;
        this.identityProvider = identityProvider;
        this.auditoria = auditoria;
    }

    public record SituacaoResultado(UUID contaId, String situacao) {
    }

    @Transactional
    public SituacaoResultado suspender(UUID contaId) {
        AlvoGestao alvo = contaGerenciavelOuFalha(contaId);
        ContaAcesso conta = alvo.conta();
        try {
            conta.suspender();
        } catch (IllegalStateException e) {
            throw ErroDominio.de(CodigoErro.SITUACAO_CONTA_INVALIDA, e.getMessage())
                    .comDetalhe("situacaoAtual", conta.getSituacao());
        }
        contaRepository.saveAndFlush(conta);
        revogarSeVinculada(conta);
        audit(conta, alvo.unidadeId(), "CONTA_SUSPENSA");
        return new SituacaoResultado(conta.getId(), conta.getSituacao());
    }

    @Transactional
    public SituacaoResultado reativar(UUID contaId) {
        AlvoGestao alvo = contaGerenciavelOuFalha(contaId);
        ContaAcesso conta = alvo.conta();
        try {
            conta.reativar();
        } catch (IllegalStateException e) {
            throw ErroDominio.de(CodigoErro.SITUACAO_CONTA_INVALIDA, e.getMessage())
                    .comDetalhe("situacaoAtual", conta.getSituacao());
        }
        contaRepository.saveAndFlush(conta);
        // sem emissão automática de credencial: se o titular não tiver como entrar,
        // o operador emite código de recuperação como passo separado e auditado
        audit(conta, alvo.unidadeId(), "CONTA_REATIVADA");
        return new SituacaoResultado(conta.getId(), conta.getSituacao());
    }

    @Transactional
    public SituacaoResultado encerrar(UUID contaId) {
        AlvoGestao alvo = contaGerenciavelOuFalha(contaId);
        ContaAcesso conta = alvo.conta();
        try {
            conta.encerrar();
        } catch (IllegalStateException e) {
            throw ErroDominio.de(CodigoErro.SITUACAO_CONTA_INVALIDA, e.getMessage())
                    .comDetalhe("situacaoAtual", conta.getSituacao());
        }
        contaRepository.saveAndFlush(conta);
        revogarSeVinculada(conta);
        audit(conta, alvo.unidadeId(), "CONTA_ENCERRADA");
        return new SituacaoResultado(conta.getId(), conta.getSituacao());
    }

    private record AlvoGestao(ContaAcesso conta, UUID unidadeId) {
    }

    private AlvoGestao contaGerenciavelOuFalha(UUID contaId) {
        autorizacao.exigirSegundoFator();
        ContaAcesso conta = contaRepository.findById(contaId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.CONTA_NAO_ENCONTRADA));
        if (conta.getPessoaId() == null) {
            throw ErroDominio.de(CodigoErro.CONTA_SEM_PESSOA);
        }
        if (autorizacao.contaAtual().contaId().equals(contaId)) {
            throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO,
                    "Operador não pode suspender nem encerrar a própria conta");
        }
        return new AlvoGestao(conta, escopo.unidadeAutorizadaOuFalha(conta.getPessoaId()));
    }

    private void revogarSeVinculada(ContaAcesso conta) {
        if (conta.getUidProvedor() != null) {
            identityProvider.revogarSessoes(conta.getProjetoProvedor(), conta.getUidProvedor());
        }
    }

    private void audit(ContaAcesso conta, UUID unidadeId, String evento) {
        var unidade = estrutura.consultarUnidade(unidadeId);
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                evento, "conta_acesso", conta.getId(), ResultadoAuditoria.SUCESSO);
    }
}
