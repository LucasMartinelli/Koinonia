package org.koinonia.identidade.internal.app;

import java.time.Instant;
import java.util.UUID;
import org.koinonia.identidade.api.IdentityProviderPort;
import org.koinonia.identidade.api.IdentityProviderPort.CredencialPrimeiroAcesso;
import org.koinonia.identidade.internal.app.CodigoAtivacaoService.AtivacaoResultado;
import org.koinonia.identidade.internal.domain.CodigoAtivacao;
import org.koinonia.identidade.internal.domain.CodigoAtivacaoRepository;
import org.koinonia.identidade.internal.domain.ContaAcesso;
import org.koinonia.identidade.internal.domain.ContaAcessoRepository;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Etapas transacionais da ativação, isoladas da orquestração pública. Cada método
 * é uma transação completa: o incremento de tentativa inválida confirma mesmo que o
 * fluxo termine em erro de autenticação; o consumo+ativação é atômico no sucesso.
 */
@Service
public class AtivacaoTransacionalService {

    private final CodigoAtivacaoRepository codigoRepository;
    private final ContaAcessoRepository contaRepository;
    private final IdentityProviderPort identityProvider;
    private final Auditoria auditoria;

    public AtivacaoTransacionalService(CodigoAtivacaoRepository codigoRepository,
                                       ContaAcessoRepository contaRepository,
                                       IdentityProviderPort identityProvider, Auditoria auditoria) {
        this.codigoRepository = codigoRepository;
        this.contaRepository = contaRepository;
        this.identityProvider = identityProvider;
        this.auditoria = auditoria;
    }

    /**
     * REQUIRES_NEW defensivo: mesmo se um dia for chamado dentro de outra transação,
     * o contador de tentativas e a auditoria de negação não podem ser desfeitos.
     * Nunca chamar com a linha do código já bloqueada pela transação externa.
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void registrarTentativaInvalida(UUID codigoId) {
        CodigoAtivacao codigo = codigoRepository.buscarParaAtualizar(codigoId).orElse(null);
        if (codigo == null || !codigo.utilizavelEm(Instant.now())) {
            return;
        }
        codigo.registrarTentativaInvalida();
        codigoRepository.save(codigo);
        auditoria.registrar(null, new ContextoInstitucional(codigo.getOrganizacaoId(), codigo.getUnidadeId(), null),
                "ATIVACAO_NEGADA", "conta_acesso", codigo.getContaId(), ResultadoAuditoria.NEGADO);
    }

    /**
     * Consumo atômico com lock pessimista: a revalidação dentro da transação serializada
     * garante uso único — duas ativações concorrentes com o mesmo código nunca passam juntas.
     * Ramifica pela finalidade do código: primeiro acesso ativa a conta pendente;
     * recuperação re-bootstrapa a sessão de conta ativa revogando as sessões anteriores
     * (o aparelho perdido/roubado morre antes da nova credencial nascer).
     */
    @Transactional
    public AtivacaoResultado concluirAtivacao(UUID codigoId) {
        CodigoAtivacao candidato = codigoRepository.buscarParaAtualizar(codigoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.ATIVACAO_INVALIDA));
        if (!candidato.utilizavelEm(Instant.now())) {
            throw ErroDominio.de(CodigoErro.ATIVACAO_INVALIDA);
        }
        ContaAcesso conta = contaRepository.findById(candidato.getContaId())
                .orElseThrow(() -> ErroDominio.de(CodigoErro.CONTA_NAO_ENCONTRADA));
        boolean recuperacao = CodigoAtivacaoService.RECUPERACAO.equals(candidato.getFinalidade());
        String uid = conta.getId().toString();
        CredencialPrimeiroAcesso credencial;
        String eventoAuditoria;
        if (recuperacao) {
            if (!ContaAcesso.ATIVA.equals(conta.getSituacao()) || conta.getUidProvedor() == null) {
                // conta suspensa/encerrada entre a emissão e o consumo — recuperação não se aplica
                throw ErroDominio.de(CodigoErro.ATIVACAO_INVALIDA);
            }
            // revogação primeiro: as sessões do aparelho anterior morrem antes da nova nascer.
            // Falha do provedor aborta a operação — recuperação pela metade deixaria o aparelho vivo.
            identityProvider.revogarSessoes(conta.getProjetoProvedor(), conta.getUidProvedor());
            credencial = identityProvider.emitirCredencialPrimeiroAcesso(uid, conta.getEmail());
            eventoAuditoria = "RECUPERACAO_CONCLUIDA";
        } else {
            credencial = identityProvider.emitirCredencialPrimeiroAcesso(uid, conta.getEmail());
            conta.ativarComIdentidadeExterna(credencial.projeto(), credencial.uid(), conta.getEmail());
            eventoAuditoria = "ATIVACAO_CONCLUIDA";
        }
        candidato.consumir();
        contaRepository.saveAndFlush(conta);
        codigoRepository.saveAndFlush(candidato);
        auditoria.registrar(conta.getId(), new ContextoInstitucional(candidato.getOrganizacaoId(),
                candidato.getUnidadeId(), null), eventoAuditoria, "conta_acesso", conta.getId(),
                ResultadoAuditoria.SUCESSO);
        return new AtivacaoResultado(conta.getId(), conta.getPessoaId(), credencial.token(), credencial.tipoToken(),
                credencial.exigeTrocaNoCliente());
    }
}
