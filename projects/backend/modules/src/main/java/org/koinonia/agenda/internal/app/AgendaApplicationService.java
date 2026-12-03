package org.koinonia.agenda.internal.app;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import org.koinonia.agenda.api.VisibilidadeAudiencia;
import org.koinonia.agenda.internal.domain.Evento;
import org.koinonia.agenda.internal.domain.EventoRepository;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.Papel;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.koinonia.pessoas.api.PessoasOperacoes;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Casos de uso de agenda e avisos. Autorização verificada aqui — não só no controller —
 * porque o worker executa operações de domínio sem HTTP. A leitura segue a política de
 * visibilidade da audiência resolvida sobre a hierarquia institucional.
 */
@Service
@Transactional
public class AgendaApplicationService {

    private final EventoRepository eventos;
    private final EstruturaOperacoes estrutura;
    private final PessoasOperacoes pessoas;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;

    public AgendaApplicationService(EventoRepository eventos, EstruturaOperacoes estrutura,
                                    PessoasOperacoes pessoas, Autorizacao autorizacao, Auditoria auditoria) {
        this.eventos = eventos;
        this.estrutura = estrutura;
        this.pessoas = pessoas;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
    }

    // ---------- eventos ----------

    public Evento criarEvento(UUID unidadeId, UUID grupoId, String titulo, String descricao,
                              String local, Instant inicioEm, Instant fimEm,
                              String recorrencia, VisibilidadeAudiencia audiencia) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE);
        var unidade = estrutura.consultarUnidade(unidadeId);
        if (audiencia == VisibilidadeAudiencia.GRUPO && grupoId == null) {
            throw ErroDominio.validacao("Audiência de grupo exige o grupo vinculado");
        }
        var evento = new Evento(unidade.organizacaoId(), unidadeId, grupoId, titulo, descricao, local,
                inicioEm, fimEm, recorrencia, audiencia.name());
        eventos.save(evento);
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "EVENTO_CRIADO", "evento", evento.getId(), ResultadoAuditoria.SUCESSO);
        return evento;
    }

    /**
     * Cancelamento propaga por construção: como as unidades referenciam o evento e nunca
     * o recopiam, basta mudar o status aqui para ele desaparecer de todas as agendas.
     */
    public Evento cancelarEvento(UUID eventoId) {
        var evento = eventos.findById(eventoId)
                .orElseThrow(() -> ErroDominio.naoEncontrado("Evento não encontrado"));
        autorizacao.exigirPapel(evento.getUnidadeOrigemId(), Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE);
        evento.cancelar();
        eventos.save(evento);
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(evento.getOrganizacaoId(), evento.getUnidadeOrigemId(), null),
                "EVENTO_CANCELADO", "evento", evento.getId(), ResultadoAuditoria.SUCESSO);
        return evento;
    }

    /**
     * Agenda de uma unidade: eventos cuja audiência cobre a unidade, resolvido sobre a
     * hierarquia. UNIDADE: publicados nela; SUBARVORE: publicados nela ou em qualquer
     * ancestral; ORGANIZACAO/PUBLICA: da organização inteira. Cancelados nunca aparecem —
     * é a propagação estrutural do cancelamento.
     */
    @Transactional(readOnly = true)
    public List<Evento> agendaDaUnidade(UUID unidadeId) {
        exigirVinculoOuConcessao(unidadeId);
        var unidade = estrutura.consultarUnidade(unidadeId);
        var superiores = estrutura.unidadesSuperiores(unidadeId);
        var organizacaoInteira = estrutura.unidadesDaOrganizacao(unidade.organizacaoId()).stream()
                .map(EstruturaOperacoes.UnidadeInfo::id).toList();

        var candidatos = eventos.findByUnidadeOrigemIdInAndInicioEmAfterOrderByInicioEm(
                organizacaoInteira, Instant.now().minusSeconds(86400));
        return candidatos.stream()
                .filter(e -> !"CANCELADO".equals(e.getStatus()))
                .filter(e -> visivelParaUnidade(e, unidadeId, superiores))
                .toList();
    }

    /**
     * Primitivo de leitura unitária: vínculo vigente ou qualquer concessão na unidade.
     * Não pode morar no módulo de identidade — vínculos são do módulo de pessoas e a
     * dependência seria circular; a composição das duas portas fica no consumidor.
     */
    private void exigirVinculoOuConcessao(UUID unidadeId) {
        var conta = autorizacao.contaAtual();
        boolean concessionado = conta.concessoes().stream().anyMatch(c -> c.unidadeId().equals(unidadeId));
        if (concessionado) {
            return;
        }
        boolean vinculado = conta.pessoaId() != null
                && pessoas.unidadesVinculadas(conta.pessoaId()).contains(unidadeId);
        if (!vinculado) {
            throw ErroDominio.naoAutorizado("A leitura da agenda exige vínculo ou concessão na unidade");
        }
    }

    private boolean visivelParaUnidade(Evento evento, UUID unidadeId, List<UUID> superiores) {
        return switch (VisibilidadeAudiencia.valueOf(evento.getAudiencia())) {
            case ORGANIZACAO, PUBLICA -> true;
            case UNIDADE, GRUPO -> evento.getUnidadeOrigemId().equals(unidadeId);
            case SUBARVORE -> evento.getUnidadeOrigemId().equals(unidadeId)
                    || superiores.contains(evento.getUnidadeOrigemId());
        };
    }

    /**
     * Projeção pública anônima: somente audiência PUBLICA e status publicado. O controller
     * serializa exclusivamente pela whitelist — a entidade jamais vaza integralmente.
     */
    @Transactional(readOnly = true)
    public List<Evento> agendaPublica() {
        return eventos.findByAudienciaAndStatusAndInicioEmAfterOrderByInicioEm("PUBLICA", "PUBLICADO", Instant.now());
    }

}
