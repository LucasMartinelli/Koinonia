package org.koinonia.identidade.api;

import java.time.LocalDate;
import java.util.UUID;

/**
 * Concessão vigente de uma conta: papel + escopo (unidade obrigatória,
 * departamento opcional) + vigência. É o que o backoffice consome para montar
 * capabilities e o que os application services verificam antes de agir.
 */
public record ConcessaoInfo(UUID id, Papel papel, UUID unidadeId, String departamento,
                            LocalDate inicioVigencia, LocalDate fimVigencia) {

    public boolean vigenteEm(LocalDate data) {
        boolean comecou = !data.isBefore(inicioVigencia);
        boolean naoTerminou = fimVigencia == null || !data.isAfter(fimVigencia);
        return comecou && naoTerminou;
    }
}
