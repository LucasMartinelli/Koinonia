package org.koinonia.identidade.api;

import java.util.List;
import java.util.UUID;

/**
 * Conta autenticada na requisição corrente, já associada às concessões vigentes.
 * pessoaId pode ser nulo: a conta pode existir antes do vínculo com a pessoa
 * cadastrada (a secretaria cadastra a pessoa antes de ela ter login).
 */
public record ContaAutenticada(UUID contaId, UUID pessoaId, String email, boolean segundoFator,
                               List<ConcessaoInfo> concessoes) {

    public boolean temConcessao(Papel papel, UUID unidadeId) {
        if (papel.privilegiado() && !segundoFator) {
            return false;
        }
        return concessoes.stream().anyMatch(c -> c.papel() == papel && c.unidadeId().equals(unidadeId));
    }

    public boolean temQualquerConcessaoEm(UUID unidadeId, Papel... papeis) {
        for (Papel papel : papeis) {
            if (temConcessao(papel, unidadeId)) {
                return true;
            }
        }
        return false;
    }
}
