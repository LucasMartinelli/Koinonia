package org.koinonia.grupos.internal.app;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.koinonia.grupos.api.EscalaConsultas;
import org.koinonia.grupos.internal.domain.Atribuicao;
import org.koinonia.grupos.internal.domain.AtribuicaoRepository;
import org.koinonia.grupos.internal.domain.Escala;
import org.koinonia.grupos.internal.domain.EscalaRepository;
import org.koinonia.grupos.internal.domain.GrupoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class EscalaConsultasImpl implements EscalaConsultas {

    private final AtribuicaoRepository atribuicaoRepository;
    private final EscalaRepository escalaRepository;
    private final GrupoRepository grupoRepository;

    public EscalaConsultasImpl(AtribuicaoRepository atribuicaoRepository, EscalaRepository escalaRepository,
                               GrupoRepository grupoRepository) {
        this.atribuicaoRepository = atribuicaoRepository;
        this.escalaRepository = escalaRepository;
        this.grupoRepository = grupoRepository;
    }

    @Override
    public List<EscalaPublicada> escalasPublicadas(UUID unidadeId, java.time.Instant inicio, java.time.Instant fim) {
        List<EscalaPublicada> resultado = new ArrayList<>();
        for (var grupo : grupoRepository.findByUnidadeIdOrderByNome(unidadeId)) {
            for (Escala escala : escalaRepository.findByGrupoIdOrderByInicioEm(grupo.getId())) {
                if (Escala.PUBLICADA.equals(escala.getStatus())
                        && !escala.getInicioEm().isBefore(inicio) && !escala.getInicioEm().isAfter(fim)) {
                    resultado.add(new EscalaPublicada(escala.getId(), escala.getTitulo(), grupo.getNome(),
                            escala.getInicioEm(), escala.getFimEm()));
                }
            }
        }
        return resultado;
    }

    @Override
    public PendenciasEscala pendenciasDaUnidade(UUID unidadeId) {
        long publicadas = atribuicaoRepository.contarEscalasPublicadasNaUnidade(unidadeId);
        long pendentes = 0;
        long confirmadas = 0;
        long recusadas = 0;
        for (Object[] linha : atribuicaoRepository.contarPorRespostaNaUnidade(unidadeId)) {
            String resposta = (String) linha[0];
            long total = ((Number) linha[1]).longValue();
            switch (resposta) {
                case Atribuicao.PENDENTE -> pendentes = total;
                case Atribuicao.CONFIRMADA -> confirmadas = total;
                case Atribuicao.RECUSADA -> recusadas = total;
                default -> {
                }
            }
        }
        List<PendenciaPorGrupo> porGrupo = new ArrayList<>();
        for (Object[] linha : atribuicaoRepository.contarPendentesPorGrupoNaUnidade(unidadeId)) {
            porGrupo.add(new PendenciaPorGrupo((UUID) linha[0], (String) linha[1], ((Number) linha[2]).longValue()));
        }
        return new PendenciasEscala(unidadeId, publicadas, pendentes, confirmadas, recusadas, porGrupo);
    }
}
