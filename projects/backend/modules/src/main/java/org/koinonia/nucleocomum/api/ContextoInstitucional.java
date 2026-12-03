package org.koinonia.nucleocomum.api;

import java.util.UUID;

/**
 * Contexto institucional em que uma ação é executada. Toda operação de gestão
 * acontece dentro de uma organização e de uma unidade; o departamento é opcional.
 */
public record ContextoInstitucional(UUID organizacaoId, UUID unidadeId, String departamento) {

    public ContextoInstitucional {
        if (organizacaoId == null || unidadeId == null) {
            throw new IllegalArgumentException("Contexto institucional exige organização e unidade");
        }
    }
}
