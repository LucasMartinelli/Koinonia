package org.koinonia.grupos.internal.infra;

import java.util.UUID;
import org.koinonia.grupos.internal.domain.GrupoRepository;
import org.koinonia.nomeacoes.api.ColetivoConsultaPort;
import org.springframework.stereotype.Component;

/**
 * Implementação da porta invertida de nomeações: valida existência, unidade e
 * situação do coletivo sem que o módulo de nomeações dependa de grupos.
 */
@Component
public class ColetivoConsultaAdapter implements ColetivoConsultaPort {

    private final GrupoRepository grupoRepository;

    public ColetivoConsultaAdapter(GrupoRepository grupoRepository) {
        this.grupoRepository = grupoRepository;
    }

    @Override
    public boolean coletivoAtivoNaUnidade(UUID grupoId, UUID unidadeId) {
        return grupoRepository.findById(grupoId)
                .map(g -> g.getUnidadeId().equals(unidadeId) && g.ativo())
                .orElse(false);
    }
}
