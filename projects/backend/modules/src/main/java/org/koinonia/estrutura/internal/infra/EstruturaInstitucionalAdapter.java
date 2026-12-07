package org.koinonia.estrutura.internal.infra;

import java.util.List;
import java.util.UUID;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.identidade.api.EstruturaInstitucionalPort;
import org.springframework.stereotype.Component;

/**
 * Implementa a porta que a identidade define para a estrutura institucional.
 * A tradução para o modelo público de estrutura fica aqui — identidade nunca
 * importa tipos do módulo de estrutura, mantendo o grafo acíclico.
 */
@Component
public class EstruturaInstitucionalAdapter implements EstruturaInstitucionalPort {

    private final EstruturaOperacoes estrutura;

    public EstruturaInstitucionalAdapter(EstruturaOperacoes estrutura) {
        this.estrutura = estrutura;
    }

    @Override
    public List<UUID> unidadesSuperiores(UUID unidadeId) {
        return estrutura.unidadesSuperiores(unidadeId);
    }

    @Override
    public List<UUID> unidadesSubordinadas(UUID unidadeId) {
        return estrutura.unidadesSubordinadas(unidadeId);
    }

    @Override
    public UnidadeBasica consultarUnidade(UUID unidadeId) {
        var unidade = estrutura.consultarUnidade(unidadeId);
        return new UnidadeBasica(unidade.id(), unidade.organizacaoId(), unidade.situacao(), unidade.tipo(),
                unidade.operacional(), unidade.nivelOperacional());
    }
}
