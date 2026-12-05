package org.koinonia.pessoas.internal.app;

import java.time.Duration;
import java.time.LocalDate;
import java.util.UUID;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.identidade.api.AcessoConsultas;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.Papel;
import org.koinonia.nucleocomum.api.AgendadorDeJobs;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.koinonia.pessoas.api.NotificacaoTransferenciaPayload;
import org.koinonia.pessoas.internal.domain.Pessoa;
import org.koinonia.pessoas.internal.domain.PessoaRepository;
import org.koinonia.pessoas.internal.domain.Vinculo;
import org.koinonia.pessoas.internal.domain.VinculoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Transferência de pessoa entre unidades — a transação cross-domínio da spec:
 * encerramento do vínculo de origem + novo vínculo de destino + auditoria +
 * job de notificação na MESMA transação. Ou tudo acontece, ou nada.
 * Exige concessão de secretaria/administração nas DUAS unidades.
 */
@Service
@Transactional
public class TransferenciaApplicationService {

    private final VinculoRepository vinculoRepository;
    private final PessoaRepository pessoaRepository;
    private final EstruturaOperacoes estrutura;
    private final AcessoConsultas acessoConsultas;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;
    private final AgendadorDeJobs agendador;

    public TransferenciaApplicationService(VinculoRepository vinculoRepository, PessoaRepository pessoaRepository,
                                           EstruturaOperacoes estrutura, AcessoConsultas acessoConsultas,
                                           Autorizacao autorizacao, Auditoria auditoria, AgendadorDeJobs agendador) {
        this.vinculoRepository = vinculoRepository;
        this.pessoaRepository = pessoaRepository;
        this.estrutura = estrutura;
        this.acessoConsultas = acessoConsultas;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
        this.agendador = agendador;
    }

    public Vinculo transferir(UUID pessoaId, UUID unidadeOrigemId, UUID unidadeDestinoId,
                              String categoria, LocalDate inicioVigencia) {
        autorizacao.exigirPapel(unidadeOrigemId, Papel.SECRETARIA, Papel.ADMINISTRACAO);
        autorizacao.exigirPapel(unidadeDestinoId, Papel.SECRETARIA, Papel.ADMINISTRACAO);
        autorizacao.exigirSegundoFator();
        if (unidadeOrigemId.equals(unidadeDestinoId)) {
            throw ErroDominio.de(CodigoErro.MESMA_ORIGEM_DESTINO);
        }
        if (inicioVigencia == null) {
            throw ErroDominio.validacao("inicioVigencia", "início de vigência do novo vínculo é obrigatório");
        }
        Pessoa pessoa = pessoaRepository.findById(pessoaId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.PESSOA_NAO_ENCONTRADA));

        Vinculo vinculoOrigem = vinculoRepository.findByPessoaId(pessoaId).stream()
                .filter(v -> v.getUnidadeId().equals(unidadeOrigemId) && v.vigenteEm(LocalDate.now()))
                .findFirst()
                .orElseThrow(() -> ErroDominio.de(CodigoErro.SEM_VINCULO_VIGENTE));

        vinculoOrigem.encerrar(inicioVigencia.minusDays(1));
        Vinculo vinculoDestino = vinculoRepository.save(
                new Vinculo(pessoaId, unidadeDestinoId, categoria, inicioVigencia));

        var origem = estrutura.consultarUnidade(unidadeOrigemId);
        var destino = estrutura.consultarUnidade(unidadeDestinoId);
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(destino.organizacaoId(), unidadeDestinoId, null),
                "PESSOA_TRANSFERIDA", "pessoa", pessoaId, ResultadoAuditoria.SUCESSO);

        for (String email : acessoConsultas.emailsComPapelVigente(unidadeDestinoId, Papel.SECRETARIA)) {
            agendador.agendar(NotificacaoTransferenciaPayload.TIPO_JOB,
                    "transferencia:" + vinculoDestino.getId() + ":destino:" + email,
                    new NotificacaoTransferenciaPayload(email, pessoa.getNome(), origem.nome(), destino.nome()),
                    Duration.ZERO);
        }
        for (String email : acessoConsultas.emailsComPapelVigente(unidadeOrigemId, Papel.SECRETARIA)) {
            agendador.agendar(NotificacaoTransferenciaPayload.TIPO_JOB,
                    "transferencia:" + vinculoDestino.getId() + ":origem:" + email,
                    new NotificacaoTransferenciaPayload(email, pessoa.getNome(), origem.nome(), destino.nome()),
                    Duration.ZERO);
        }
        return vinculoDestino;
    }

    /** Encerramento simples de vínculo, sem destino — desligamento. */
    public void encerrarVinculo(UUID vinculoId, LocalDate fimVigencia) {
        Vinculo vinculo = vinculoRepository.findById(vinculoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.VINCULO_NAO_ENCONTRADO));
        autorizacao.exigirPapel(vinculo.getUnidadeId(), Papel.SECRETARIA, Papel.ADMINISTRACAO);
        autorizacao.exigirSegundoFator();
        if (fimVigencia == null) {
            throw ErroDominio.validacao("fimVigencia", "fim de vigência é obrigatório");
        }
        vinculo.encerrar(fimVigencia);

        var unidade = estrutura.consultarUnidade(vinculo.getUnidadeId());
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), vinculo.getUnidadeId(), null),
                "VINCULO_ENCERRADO", "vinculo", vinculoId, ResultadoAuditoria.SUCESSO);
    }
}
