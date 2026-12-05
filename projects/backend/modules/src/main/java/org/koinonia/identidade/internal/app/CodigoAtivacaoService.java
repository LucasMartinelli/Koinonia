package org.koinonia.identidade.internal.app;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.EstruturaInstitucionalPort;
import org.koinonia.identidade.api.Papel;
import org.koinonia.identidade.api.PessoasCadastroPort;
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
import org.springframework.transaction.annotation.Transactional;

/**
 * Emissão e orquestração da ativação por código presencial. A ativação pública
 * NÃO é transacional de propósito: validação, registro de tentativa inválida e
 * consumo são transações independentes — uma tentativa errada precisa persistir
 * mesmo terminando em erro, o que seria desfeito pelo rollback de uma transação única.
 */
@Service
public class CodigoAtivacaoService {

    static final String ALFABETO_CODIGO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    static final int TAMANHO_CODIGO = 8;
    static final Duration VALIDADE_CODIGO = Duration.ofHours(72);

    private final CodigoAtivacaoRepository codigoRepository;
    private final ContaAcessoRepository contaRepository;
    private final PessoasCadastroPort pessoas;
    private final EstruturaInstitucionalPort estrutura;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;
    private final CodigoAtivacaoProtecao codigoProtecao;
    private final AtivacaoTransacionalService ativacaoTransacional;
    private final EscopoHierarquicoAcesso escopo;
    private final SecureRandom random = new SecureRandom();

    static final String PRIMEIRO_ACESSO = "PRIMEIRO_ACESSO";
    static final String RECUPERACAO = "RECUPERACAO";

    public CodigoAtivacaoService(CodigoAtivacaoRepository codigoRepository, ContaAcessoRepository contaRepository,
                                 PessoasCadastroPort pessoas, EstruturaInstitucionalPort estrutura,
                                 Autorizacao autorizacao, Auditoria auditoria, CodigoAtivacaoProtecao codigoProtecao,
                                 AtivacaoTransacionalService ativacaoTransacional, EscopoHierarquicoAcesso escopo) {
        this.codigoRepository = codigoRepository;
        this.contaRepository = contaRepository;
        this.pessoas = pessoas;
        this.estrutura = estrutura;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
        this.codigoProtecao = codigoProtecao;
        this.ativacaoTransacional = ativacaoTransacional;
        this.escopo = escopo;
    }

    public record CodigoEmitido(UUID codigoId, UUID contaId, String codigo, Instant expiraEm) {
    }

    public record AtivacaoResultado(UUID contaId, UUID pessoaId, String credencialPrimeiroAcesso,
                                    String tipoCredencial, boolean exigeTrocaNoCliente) {
    }

    /**
     * Emite novo código e invalida os anteriores — o valor em claro existe apenas na resposta.
     * A finalidade deriva da situação da conta, sem escolha do operador:
     * pendente vira primeiro acesso; ativa vira recuperação (reemissão da spec —
     * troca/perda de aparelho). Suspensa/encerrada não emite: reative primeiro,
     * se for o caso. Spec: reemissão exige operador autorizado com MFA recente e
     * confirmação presencial da identidade do titular (procedimento operacional).
     */
    @Transactional
    public CodigoEmitido emitirCodigo(UUID contaId) {
        autorizacao.exigirSegundoFator();
        ContaAcesso conta = contaRepository.findById(contaId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.CONTA_NAO_ENCONTRADA));
        String finalidade;
        if (ContaAcesso.PENDENTE_ATIVACAO.equals(conta.getSituacao()) && conta.getPessoaId() != null) {
            finalidade = PRIMEIRO_ACESSO;
        } else if (ContaAcesso.ATIVA.equals(conta.getSituacao()) && conta.getPessoaId() != null) {
            finalidade = RECUPERACAO;
        } else {
            throw ErroDominio.de(CodigoErro.SITUACAO_CONTA_INVALIDA,
                            "Emissão de código para conta em situação " + conta.getSituacao())
                    .comDetalhe("situacaoAtual", conta.getSituacao());
        }
        UUID unidadeId = escopo.unidadeAutorizadaOuFalha(conta.getPessoaId());
        var unidade = estrutura.consultarUnidade(unidadeId);

        codigoRepository.findByContaIdOrderByCriadoEmDesc(contaId).forEach(CodigoAtivacao::invalidar);
        // a unicidade parcial de código ativo precisa enxergar a invalidação antes do insert
        codigoRepository.flush();
        String codigo = gerarCodigo();
        Instant expiraEm = Instant.now().plus(VALIDADE_CODIGO);
        CodigoAtivacao entidade = new CodigoAtivacao(contaId, conta.getPessoaId(), unidade.organizacaoId(), unidadeId,
                hashCodigo(codigo), autorizacao.contaAtual().contaId(), expiraEm, finalidade);
        codigoRepository.saveAndFlush(entidade);
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                PRIMEIRO_ACESSO.equals(finalidade) ? "CODIGO_ATIVACAO_EMITIDO" : "CODIGO_RECUPERACAO_EMITIDO",
                "conta_acesso", contaId, ResultadoAuditoria.SUCESSO);
        return new CodigoEmitido(entidade.getId(), contaId, codigo, expiraEm);
    }

    /**
     * Ativação pública com resposta neutra: o par CPF+código ou é válido por completo,
     * ou falha. Orquestra sem transação própria — cada etapa transacional commita
     * independentemente: tentativa inválida incrementa e persiste; sucesso consome
     * código e ativa conta atomicamente.
     */
    public AtivacaoResultado ativar(String cpf, String codigo) {
        String hash = hashCodigo(codigo == null ? "" : codigo);
        var candidato = codigoRepository.findByCodigoHash(hash).orElse(null);
        if (candidato == null || !candidato.utilizavelEm(Instant.now())) {
            throw ErroDominio.de(CodigoErro.ATIVACAO_INVALIDA);
        }
        if (!pessoas.cpfConfere(candidato.getPessoaId(), candidato.getOrganizacaoId(), cpf)) {
            ativacaoTransacional.registrarTentativaInvalida(candidato.getId());
            throw ErroDominio.de(CodigoErro.ATIVACAO_INVALIDA);
        }
        return ativacaoTransacional.concluirAtivacao(candidato.getId());
    }

    private String gerarCodigo() {
        StringBuilder codigo = new StringBuilder(TAMANHO_CODIGO);
        for (int i = 0; i < TAMANHO_CODIGO; i++) {
            codigo.append(ALFABETO_CODIGO.charAt(random.nextInt(ALFABETO_CODIGO.length())));
        }
        return codigo.toString();
    }

    private String hashCodigo(String codigo) {
        return codigoProtecao.hash(codigo);
    }
}
