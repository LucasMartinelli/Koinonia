package org.koinonia.identidade.internal.infra;

import java.util.Collection;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import org.koinonia.identidade.internal.domain.ContaAcessoRepository;
import org.koinonia.nucleocomum.api.DependenciasPessoaPort;
import org.springframework.stereotype.Component;

/**
 * Conta de acesso vinculada é vida própria da pessoa: login, concessões e histórico
 * de autenticação não podem virar referência pendente por reversão de importação.
 */
@Component
public class DependenciasContaAdapter implements DependenciasPessoaPort {

    private final ContaAcessoRepository contaRepository;

    public DependenciasContaAdapter(ContaAcessoRepository contaRepository) {
        this.contaRepository = contaRepository;
    }

    @Override
    public Set<UUID> pessoasComDependencias(Collection<UUID> pessoaIds) {
        if (pessoaIds.isEmpty()) {
            return Set.of();
        }
        Set<UUID> resultado = new HashSet<>();
        contaRepository.findAllByPessoaIdIn(pessoaIds).forEach(c -> resultado.add(c.getPessoaId()));
        return resultado;
    }
}
