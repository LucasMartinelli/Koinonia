package org.koinonia.identidade.internal.app;

import java.time.LocalDate;
import java.util.List;
import org.koinonia.identidade.api.ContaAutenticada;
import org.koinonia.identidade.api.ConcessaoInfo;
import org.koinonia.identidade.api.IdentityProviderPort.IdentidadeExterna;
import org.koinonia.identidade.internal.domain.ContaAcesso;
import org.koinonia.identidade.internal.domain.ContaAcessoRepository;
import org.koinonia.identidade.internal.domain.Concessao;
import org.koinonia.identidade.internal.domain.ConcessaoRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Resolve a identidade externa verificada para a conta interna com UUID próprio.
 * Na primeira autenticação a conta é provisionada sem vínculo com pessoa — a
 * secretaria pode cadastrar a pessoa antes de ela ter login, e o vínculo é feito
 * por fluxo próprio. Concessões são lidas a cada requisição: encerrar uma concessão
 * impede novas ações naquele escopo mesmo com o token ainda válido.
 */
@Service
public class AutenticacaoService {

    private static final Logger log = LoggerFactory.getLogger(AutenticacaoService.class);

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
                .orElseGet(() -> provisionar(identidade));

        LocalDate hoje = LocalDate.now();
        List<ConcessaoInfo> concessoesVigentes = concessaoRepository.findByContaId(conta.getId()).stream()
                .filter(c -> c.vigenteEm(hoje))
                .map(this::paraInfo)
                .toList();

        return new ContaAutenticada(conta.getId(), conta.getPessoaId(), conta.getEmail(),
                identidade.segundoFator(), concessoesVigentes);
    }

    private ContaAcesso provisionar(IdentidadeExterna identidade) {
        try {
            ContaAcesso nova = new ContaAcesso(identidade.projeto(), identidade.uid(), identidade.email(), null);
            log.info("provisionando nova conta de acesso para o projeto {}", identidade.projeto());
            return contaRepository.saveAndFlush(nova);
        } catch (DataIntegrityViolationException e) {
            return contaRepository
                    .findByProjetoProvedorAndUidProvedor(identidade.projeto(), identidade.uid())
                    .orElseThrow(() -> e);
        }
    }

    private ConcessaoInfo paraInfo(Concessao c) {
        return new ConcessaoInfo(c.getId(), c.getPapel(), c.getUnidadeId(), c.getDepartamento(),
                c.getInicioVigencia(), c.getFimVigencia());
    }
}
