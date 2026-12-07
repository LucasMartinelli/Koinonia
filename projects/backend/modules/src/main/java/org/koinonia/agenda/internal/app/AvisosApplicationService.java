package org.koinonia.agenda.internal.app;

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
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.grupos.api.GruposOperacoes;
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
 * Casos de uso de avisos — separados dos eventos: publicação segmentada, caixa do
 * membro e ciência explícita têm ciclo de vida e razões de mudança próprios.
 */
@Service
@Transactional
public class AvisosApplicationService {

    /** Limite defensivo da caixa do membro — volume maior indica avisos não revogados, não necessidade real. */
    private static final org.springframework.data.domain.Pageable LIMITE_CAIXA =
            org.springframework.data.domain.PageRequest.of(0, 200);

    private final AvisoRepository avisos;
    private final CienciaAvisoRepository ciencias;
    private final EstruturaOperacoes estrutura;
    private final PessoasOperacoes pessoas;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;
    private final GruposOperacoes grupos;

    public AvisosApplicationService(AvisoRepository avisos, CienciaAvisoRepository ciencias,
                                    EstruturaOperacoes estrutura, PessoasOperacoes pessoas,
                                    Autorizacao autorizacao, Auditoria auditoria, GruposOperacoes grupos) {
        this.avisos = avisos;
        this.ciencias = ciencias;
        this.estrutura = estrutura;
        this.pessoas = pessoas;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
        this.grupos = grupos;
    }

    public Aviso publicarAviso(UUID unidadeId, String titulo, String corpo, VisibilidadeAudiencia audiencia,
                               boolean exigeCiencia, LocalDate validadeInicio, LocalDate validadeFim) {
        return publicarAvisoDirigido(unidadeId, titulo, corpo, audiencia, null, null,
                exigeCiencia, validadeInicio, validadeFim);
    }

    /**
     * Publicação com destino dirigido: GRUPO exige grupo do próprio unidade; DEPARTAMENTO
     * exige código do catálogo. A resolução dos destinatários é dinâmica — quem entra no
     * coletivo passa a ver o aviso vigente, quem sai deixa de ver. Nunca lista congelada.
     */
    public Aviso publicarAvisoDirigido(UUID unidadeId, String titulo, String corpo, VisibilidadeAudiencia audiencia,
                                       UUID grupoId, String departamento,
                                       boolean exigeCiencia, LocalDate validadeInicio, LocalDate validadeFim) {
        autorizacao.exigirPapel(unidadeId, Papel.SECRETARIA, Papel.ADMINISTRACAO, Papel.DIRIGENTE);
        var unidade = estrutura.consultarUnidade(unidadeId);
        if (audiencia == VisibilidadeAudiencia.GRUPO) {
            if (grupoId == null) {
                throw ErroDominio.validacao("grupoId", "audiência de grupo exige o coletivo de destino");
            }
            var coletivo = grupos.exigirColetivo(grupoId);
            if (!coletivo.unidadeId().equals(unidadeId)) {
                throw ErroDominio.validacao("grupoId", "o coletivo de destino precisa ser da unidade do aviso");
            }
        }
        if (audiencia == VisibilidadeAudiencia.DEPARTAMENTO && (departamento == null || departamento.isBlank())) {
            throw ErroDominio.validacao("departamento", "audiência de departamento exige o departamento de destino");
        }
        var aviso = avisos.save(new Aviso(unidade.organizacaoId(), unidadeId, titulo, corpo, audiencia.name(),
                grupoId, departamento, exigeCiencia, validadeInicio, validadeFim));
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "AVISO_PUBLICADO", "aviso", aviso.getId(), ResultadoAuditoria.SUCESSO);
        return aviso;
    }

    public Aviso revogarAviso(UUID avisoId) {
        var aviso = avisos.findById(avisoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.AVISO_NAO_ENCONTRADO));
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

        var minhasCiencias = ciencias.findByPessoaId(conta.pessoaId()).stream()
                .map(CienciaAviso::getAvisoId).collect(Collectors.toSet());
        // vigência, status e escopo resolvidos no banco; aqui só o refinamento de
        // audiência que depende da hierarquia — sobre poucas linhas, não a tabela
        return avisos.vigentesVisiveisEmEscopo(escopo, hoje, LIMITE_CAIXA).stream()
                .filter(a -> visivelParaMembro(a, unidadesDoMembro, superiores, conta.pessoaId()))
                .map(a -> new AvisoVisivel(a, a.isExigeCiencia() && !minhasCiencias.contains(a.getId())))
                .toList();
    }

    private boolean visivelParaMembro(Aviso aviso, List<UUID> unidadesDoMembro, List<UUID> superiores) {
        return visivelParaMembro(aviso, unidadesDoMembro, superiores, null);
    }

    private boolean visivelParaMembro(Aviso aviso, List<UUID> unidadesDoMembro, List<UUID> superiores,
                                      UUID pessoaId) {
        return switch (VisibilidadeAudiencia.valueOf(aviso.getAudiencia())) {
            case ORGANIZACAO, PUBLICA -> true;
            case UNIDADE -> unidadesDoMembro.contains(aviso.getUnidadeOrigemId());
            case SUBARVORE -> unidadesDoMembro.contains(aviso.getUnidadeOrigemId())
                    || superiores.contains(aviso.getUnidadeOrigemId());
            case GRUPO -> participaDoColetivo(pessoaId, aviso.getGrupoId());
            case DEPARTAMENTO -> participaDoDepartamento(pessoaId, aviso.getUnidadeOrigemId(), aviso.getDepartamento());
        };
    }

    /** Destino dirigido resolve por participação vigente — nunca por lista congelada de destinatários. */
    private boolean participaDoColetivo(UUID pessoaId, UUID grupoId) {
        if (pessoaId == null || grupoId == null) {
            return false;
        }
        return grupos.coletivosVigentesDaPessoa(pessoaId).stream().anyMatch(c -> c.id().equals(grupoId));
    }

    private boolean participaDoDepartamento(UUID pessoaId, UUID unidadeId, String departamento) {
        if (pessoaId == null || departamento == null) {
            return false;
        }
        return grupos.coletivosVigentesDaPessoa(pessoaId).stream()
                .anyMatch(c -> c.unidadeId().equals(unidadeId) && departamento.equals(c.departamento()));
    }

    /**
     * Ciência explícita idempotente: repetir é no-op retornando o registro existente.
     * A unicidade física (aviso, pessoa) é a última linha de defesa sob concorrência.
     */
    public CienciaAviso registrarCiencia(UUID avisoId) {
        var conta = autorizacao.contaAtual();
        if (conta.pessoaId() == null) {
            throw ErroDominio.de(CodigoErro.CONTA_SEM_PESSOA);
        }
        var aviso = avisos.findById(avisoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.AVISO_NAO_ENCONTRADO));
        if (!aviso.vigenteEm(LocalDate.now())) {
            throw ErroDominio.de(CodigoErro.AVISO_FORA_DE_VIGENCIA);
        }
        var unidadesDoMembro = pessoas.unidadesVinculadas(conta.pessoaId());
        var superioresDoMembro = unidadesDoMembro.stream()
                .flatMap(u -> estrutura.unidadesSuperiores(u).stream()).distinct().toList();
        if (!visivelParaMembro(aviso, unidadesDoMembro, superioresDoMembro, conta.pessoaId())) {
            throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO, "O aviso não é visível para esta pessoa");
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
