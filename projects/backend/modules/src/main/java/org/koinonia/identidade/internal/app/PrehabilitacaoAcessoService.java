package org.koinonia.identidade.internal.app;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.EstruturaInstitucionalPort;
import org.koinonia.identidade.api.Papel;
import org.koinonia.identidade.api.PessoasCadastroPort;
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
 * Pré-habilitação de acesso: cadastra/concilia a pessoa e cria ou reutiliza sua
 * conta pendente de ativação. A conta pendente não possui credencial externa —
 * ela só passa a existir no provedor quando o titular ativa com CPF+código.
 */
@Service
@Transactional
public class PrehabilitacaoAcessoService {

    private final ContaAcessoRepository contaRepository;
    private final PessoasCadastroPort pessoas;
    private final EstruturaInstitucionalPort estrutura;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;

    public PrehabilitacaoAcessoService(ContaAcessoRepository contaRepository, PessoasCadastroPort pessoas,
                                       EstruturaInstitucionalPort estrutura, Autorizacao autorizacao,
                                       Auditoria auditoria) {
        this.contaRepository = contaRepository;
        this.pessoas = pessoas;
        this.estrutura = estrutura;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
    }

    public record PrehabilitacaoResultado(UUID pessoaId, UUID contaId, String situacaoConta, boolean pessoaConciliada) {
    }

    public PrehabilitacaoResultado prehabilitar(UUID unidadeId, UUID pessoaIdInformada, String cpf, String nome,
                                                String categoria, LocalDate inicioVigencia, LocalDate dataNascimento,
                                                String email, String telefone) {
        autorizacao.exigirPapelHierarquico(unidadeId, Papel.SECRETARIA, Papel.DIRIGENTE, Papel.ADMINISTRACAO);
        var unidade = estrutura.consultarUnidade(unidadeId);
        if (!"ATIVA".equals(unidade.situacao())) {
            throw ErroDominio.de(CodigoErro.UNIDADE_INATIVA);
        }

        UUID pessoaId;
        boolean conciliada = false;
        if (pessoaIdInformada != null) {
            pessoas.exigirPessoaCadastrada(pessoaIdInformada);
            pessoas.completarCpf(pessoaIdInformada, unidadeId, unidade.organizacaoId(), cpf);
            pessoaId = pessoaIdInformada;
            conciliada = true;
        } else {
            var existente = pessoas.localizarIdPorCpf(unidade.organizacaoId(), cpf);
            if (existente.isPresent()) {
                pessoaId = existente.get();
                if (!pessoas.unidadesVinculadas(pessoaId).contains(unidadeId)) {
                    throw ErroDominio.de(CodigoErro.CADASTRO_PENDENTE_REVISAO);
                }
                conciliada = true;
            } else {
                pessoaId = pessoas.cadastrarComCpf(unidadeId, nome, categoria, inicioVigencia,
                        dataNascimento, email, telefone, cpf);
            }
        }

        ContaAcesso conta = contaPendenteOuExistente(pessoaId, email);
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                conciliada ? "ACESSO_PRE_HABILITADO_CONCILIADO" : "ACESSO_PRE_HABILITADO",
                "conta_acesso", conta.getId(), ResultadoAuditoria.SUCESSO);
        return new PrehabilitacaoResultado(pessoaId, conta.getId(), conta.getSituacao(), conciliada);
    }

    /**
     * Idempotente sob concorrência: o insert usa ON CONFLICT DO NOTHING sobre a
     * unicidade parcial de conta pendente; quem perde a corrida lê a conta vencedora
     * em novo snapshot — nunca há tentativa de recuperação dentro de transação abortada.
     */
    private ContaAcesso contaPendenteOuExistente(UUID pessoaId, String email) {
        List<ContaAcesso> contas = contaRepository.findAllByPessoaId(pessoaId);
        if (contas.stream().anyMatch(ContaAcesso::autenticavel)) {
            throw ErroDominio.de(CodigoErro.CONTA_JA_ATIVA);
        }
        var pendente = contas.stream().filter(c -> ContaAcesso.PENDENTE_ATIVACAO.equals(c.getSituacao())).findFirst();
        if (pendente.isPresent()) {
            return pendente.get();
        }
        contaRepository.inserirPendenteSeNaoExistir(UUID.randomUUID(), email, pessoaId, Instant.now());
        return contaRepository.findAllByPessoaId(pessoaId).stream()
                .filter(c -> ContaAcesso.PENDENTE_ATIVACAO.equals(c.getSituacao()))
                .findFirst()
                .orElseThrow(() -> ErroDominio.de(CodigoErro.CONTA_JA_ATIVA));
    }
}
