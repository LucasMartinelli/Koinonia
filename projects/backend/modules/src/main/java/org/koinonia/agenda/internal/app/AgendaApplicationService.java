package org.koinonia.agenda.internal.app;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import org.koinonia.agenda.api.VisibilidadeAudiencia;
import org.koinonia.agenda.internal.domain.Aviso;
import org.koinonia.agenda.internal.domain.AvisoRepository;
import org.koinonia.agenda.internal.domain.CienciaAviso;
import org.koinonia.agenda.internal.domain.CienciaAvisoRepository;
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
    private final AvisoRepository avisos;
    private final CienciaAvisoRepository ciencias;
    private final EstruturaOperacoes estrutura;
    private final PessoasOperacoes pessoas;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;

    public AgendaApplicationService(EventoRepository eventos, AvisoRepository avisos,
                                    CienciaAvisoRepository ciencias, EstruturaOperacoes estrutura,
                                    PessoasOperacoes pessoas, Autorizacao autorizacao, Auditoria auditoria) {
        this.eventos = eventos;
        this.avisos = avisos;
        this.ciencias = ciencias;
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

    // ---------- avisos ----------

    public Aviso publicarAviso(UUID unidadeId, String titulo, String corpo, VisibilidadeAudiencia audiencia,
                               boolean exigeCiencia, LocalDate validadeInicio, LocalDate validadeFim) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE);
        var unidade = estrutura.consultarUnidade(unidadeId);
        var aviso = avisos.save(new Aviso(unidade.organizacaoId(), unidadeId, titulo, corpo, audiencia.name(),
                exigeCiencia, validadeInicio, validadeFim));
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "AVISO_PUBLICADO", "aviso", aviso.getId(), ResultadoAuditoria.SUCESSO);
        return aviso;
    }

    public Aviso revogarAviso(UUID avisoId) {
        var aviso = avisos.findById(avisoId)
                .orElseThrow(() -> ErroDominio.naoEncontrado("Aviso não encontrado"));
        autorizacao.exigirPapel(aviso.getUnidadeOrigemId(), Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE);
        aviso.revogar();
        return avisos.save(aviso);
    }

    /**
     * Caixa de avisos do membro: vigentes e visíveis pelas unidades em que ele tem vínculo
     * vigente — incluindo os de âmbito organização/público — marcando a ciência pendente.
     */
    @Transactional(readOnly = true)
    public List<AvisoVisivel> caixaDeAvisos() {
        var conta = autorizacao.contaAtual();
        if (conta.pessoaId() == null) {
            return List.of();
        }
        var hoje = LocalDate.now();
        var unidadesDoMembro = new ArrayList<>(pessoas.unidadesVinculadas(conta.pessoaId()));
        if (unidadesDoMembro.isEmpty()) {
            return List.of();
        }
        var superiores = unidadesDoMembro.stream()
                .flatMap(u -> estrutura.unidadesSuperiores(u).stream())
                .distinct().toList();
        var escopo = new ArrayList<>(unidadesDoMembro);
        escopo.addAll(superiores);
        var organizacao = estrutura.consultarUnidade(unidadesDoMembro.getFirst()).organizacaoId();
        estrutura.unidadesDaOrganizacao(organizacao).forEach(u -> escopo.add(u.id()));

        var minhasCiencias = ciencias.findByPessoaId(conta.pessoaId()).stream()
                .map(CienciaAviso::getAvisoId).collect(Collectors.toSet());
        return avisos.findByUnidadeOrigemIdInOrderByCriadoEmDesc(escopo).stream()
                .filter(a -> a.vigenteEm(hoje))
                .filter(a -> visivelParaMembro(a, unidadesDoMembro, superiores))
                .map(a -> new AvisoVisivel(a, a.isExigeCiencia() && !minhasCiencias.contains(a.getId())))
                .toList();
    }

    private boolean visivelParaMembro(Aviso aviso, List<UUID> unidadesDoMembro, List<UUID> superiores) {
        return switch (VisibilidadeAudiencia.valueOf(aviso.getAudiencia())) {
            case ORGANIZACAO, PUBLICA -> true;
            case UNIDADE, GRUPO -> unidadesDoMembro.contains(aviso.getUnidadeOrigemId());
            case SUBARVORE -> unidadesDoMembro.contains(aviso.getUnidadeOrigemId())
                    || superiores.contains(aviso.getUnidadeOrigemId());
        };
    }

    /**
     * Ciência explícita idempotente: repetir é no-op retornando o registro existente.
     * A unicidade física (aviso, pessoa) é a última linha de defesa sob concorrência.
     */
    public CienciaAviso registrarCiencia(UUID avisoId) {
        var conta = autorizacao.contaAtual();
        if (conta.pessoaId() == null) {
            throw ErroDominio.validacao("A conta não está associada a uma pessoa cadastrada");
        }
        var aviso = avisos.findById(avisoId)
                .orElseThrow(() -> ErroDominio.naoEncontrado("Aviso não encontrado"));
        if (!aviso.vigenteEm(LocalDate.now())) {
            throw ErroDominio.validacao("O aviso não está vigente");
        }
        return ciencias.findByAvisoIdAndPessoaId(avisoId, conta.pessoaId())
                .orElseGet(() -> ciencias.save(new CienciaAviso(avisoId, conta.pessoaId())));
    }

    @Transactional(readOnly = true)
    public long totalCiencias(UUID avisoId) {
        return ciencias.countByAvisoId(avisoId);
    }

    public record AvisoVisivel(Aviso aviso, boolean cienciaPendente) {
    }
}
