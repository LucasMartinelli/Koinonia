package org.koinonia.grupos.internal.infra;

import java.util.Collection;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import org.koinonia.grupos.internal.domain.Participacao;
import org.koinonia.grupos.internal.domain.ParticipacaoRepository;
import org.koinonia.nucleocomum.api.DependenciasPessoaPort;
import org.springframework.stereotype.Component;

/**
 * Participação em grupo é vida própria da pessoa: uma vez escalada ou integrada
 * a uma equipe, o registro não pode desaparecer em reversão de importação.
 */
@Component
public class DependenciasGruposAdapter implements DependenciasPessoaPort {

    private final ParticipacaoRepository participacaoRepository;

    public DependenciasGruposAdapter(ParticipacaoRepository participacaoRepository) {
        this.participacaoRepository = participacaoRepository;
    }

    @Override
    public Set<UUID> pessoasComDependencias(Collection<UUID> pessoaIds) {
        if (pessoaIds.isEmpty()) {
            return Set.of();
        }
        Set<UUID> resultado = new HashSet<>();
        participacaoRepository.findByPessoaIdIn(pessoaIds).forEach(p -> resultado.add(p.getPessoaId()));
        return resultado;
    }
}
