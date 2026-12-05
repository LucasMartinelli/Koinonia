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
import org.koinonia.nucleocomum.api.erros.CodigoErro;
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

    /** Limite defensivo de eventos por consulta — agenda é recorte operacional, não exportação. */
    private static final org.springframework.data.domain.Pageable LIMITE_AGENDA =
            org.springframework.data.domain.PageRequest.of(0, 200);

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
            throw ErroDominio.validacao("grupoId", "audiência de grupo exige o grupo vinculado");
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
                .orElseThrow(() -> ErroDominio.de(CodigoErro.EVENTO_NAO_ENCONTRADO));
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
        // política centralizada no módulo de pessoas — nunca reimplementada por concessões cruas
        pessoas.exigirVinculoOuConcessaoEm(unidadeId);
        estrutura.consultarUnidade(unidadeId);
        var superiores = estrutura.unidadesSuperiores(unidadeId);
        var escopo = new ArrayList<UUID>();
        escopo.add(unidadeId);
        escopo.addAll(superiores);

        // cancelados, janela e escopo resolvidos no banco; aqui só o refinamento de
        // audiência que depende da hierarquia — sobre poucas linhas, não a organização inteira
        return eventos.visiveisEmEscopo(escopo, Instant.now().minusSeconds(86400), LIMITE_AGENDA).stream()
                .filter(e -> visivelParaUnidade(e, unidadeId, superiores))
                .toList();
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
        return eventos.publicosFuturos(Instant.now(), LIMITE_AGENDA);
    }

}
