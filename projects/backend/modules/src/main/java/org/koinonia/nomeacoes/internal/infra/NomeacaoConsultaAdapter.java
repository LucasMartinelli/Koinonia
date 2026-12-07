package org.koinonia.nomeacoes.internal.infra;

import java.util.UUID;
import org.koinonia.identidade.api.NomeacaoConsultaPort;
import org.koinonia.nomeacoes.api.NomeacoesOperacoes;
import org.springframework.stereotype.Component;

/**
 * Implementação da porta invertida de identidade: as capacidades efetivas da
 * conta passam a considerar nomeações organizacionais sem que identidade
 * conheça o módulo de nomeações.
 */
@Component
public class NomeacaoConsultaAdapter implements NomeacaoConsultaPort {

    private final NomeacoesOperacoes nomeacoes;

    public NomeacaoConsultaAdapter(NomeacoesOperacoes nomeacoes) {
        this.nomeacoes = nomeacoes;
    }

    @Override
    public boolean temNomeacaoVigente(UUID pessoaId, UUID unidadeId, String tipo, String departamento) {
        return nomeacoes.temNomeacaoVigente(pessoaId, unidadeId, tipo, departamento);
    }

    @Override
    public boolean ehLiderVigenteDoColetivo(UUID pessoaId, UUID grupoId) {
        return nomeacoes.ehLiderVigenteDoColetivo(pessoaId, grupoId);
    }
}
