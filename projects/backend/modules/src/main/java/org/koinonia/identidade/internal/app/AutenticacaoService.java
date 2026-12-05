package org.koinonia.identidade.internal.app;

import org.koinonia.nucleocomum.api.erros.CodigoErro;
import java.time.LocalDate;
import java.util.List;
import org.koinonia.identidade.api.ContaAutenticada;
import org.koinonia.identidade.api.ConcessaoInfo;
import org.koinonia.identidade.api.IdentityProviderPort.IdentidadeExterna;
import org.koinonia.identidade.internal.domain.ContaAcesso;
import org.koinonia.identidade.internal.domain.ContaAcessoRepository;
import org.koinonia.identidade.internal.domain.Concessao;
import org.koinonia.identidade.internal.domain.ConcessaoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Resolve a identidade externa verificada para a conta interna com UUID próprio.
 * Não provisiona conta nova: com o fluxo de pré-habilitação, toda conta precisa
 * nascer por processo controlado e ser ativada antes do primeiro acesso. Um token
 * Firebase válido sem conta interna correspondente é apenas uma identidade externa
 * não habilitada — nunca uma conta institucional implícita.
 */
@Service
public class AutenticacaoService {

    private final ContaAcessoRepository contaRepository;
    private final ConcessaoRepository concessaoRepository;

    public AutenticacaoService(ContaAcessoRepository contaRepository, ConcessaoRepository concessaoRepository) {
        this.contaRepository = contaRepository;
        this.concessaoRepository = concessaoRepository;
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public ContaAutenticada resolverConta(IdentidadeExterna identidade) {
        ContaAcesso conta = contaRepository
                .findByProjetoProvedorAndUidProvedor(identidade.projeto(), identidade.uid())
                .orElseThrow(() -> org.koinonia.nucleocomum.api.erros.ErroDominio.de(
                        org.koinonia.nucleocomum.api.erros.CodigoErro.CONTA_NAO_HABILITADA));

        if (!conta.autenticavel()) {
            throw org.koinonia.nucleocomum.api.erros.ErroDominio.de(
                    org.koinonia.nucleocomum.api.erros.CodigoErro.CONTA_INATIVA);
        }

        LocalDate hoje = LocalDate.now();
        List<ConcessaoInfo> concessoesVigentes = concessaoRepository.findByContaId(conta.getId()).stream()
                .filter(c -> c.vigenteEm(hoje))
                .map(this::paraInfo)
                .toList();

        return new ContaAutenticada(conta.getId(), conta.getPessoaId(), conta.getEmail(),
                identidade.segundoFator(), concessoesVigentes);
    }

    private ConcessaoInfo paraInfo(Concessao c) {
        return new ConcessaoInfo(c.getId(), c.getPapel(), c.getUnidadeId(), c.getDepartamento(),
                c.getAbrangencia(), c.getInicioVigencia(), c.getFimVigencia());
    }
}
