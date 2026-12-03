package org.koinonia.grupos.fixturevioladora;

import org.koinonia.pessoas.internal.domain.Pessoa;

/**
 * Fixture violadora do teste de arquitetura: uma classe no pacote de grupos
 * dependendo de internal de pessoas — exatamente o que as regras proíbem.
 * Existe apenas em fontes de teste, para provar que a regra falha quando violada.
 */
@SuppressWarnings("unused")
public class VioladorProposital {

    private Pessoa dependenciaProibida;
}
