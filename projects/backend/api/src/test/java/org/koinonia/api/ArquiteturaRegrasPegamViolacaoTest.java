package org.koinonia.api;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.assertj.core.api.Assertions.assertThat;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.lang.ArchRule;
import com.tngtech.archunit.lang.EvaluationResult;
import org.junit.jupiter.api.Test;

/**
 * Teste do teste: uma regra de arquitetura que nunca falha não protege nada.
 * A fixture violadora em org.koinonia.grupos.fixturevioladora depende de internal
 * de pessoas propositalmente — a avaliação da regra sobre ela TEM que acusar
 * violação. Se um dia a regra for enfraquecida por engano, este teste quebra.
 */
class ArquiteturaRegrasPegamViolacaoTest {

    @Test
    void regraDeFronteiraDetectaViolacaoProposital() {
        JavaClasses classes = new ClassFileImporter()
                .importPackages("org.koinonia.grupos.fixturevioladora", "org.koinonia.pessoas.internal");

        ArchRule regra = noClasses()
                .that().resideInAPackage("org.koinonia.grupos..")
                .should().dependOnClassesThat().resideInAPackage("org.koinonia.pessoas.internal..");

        EvaluationResult resultado = regra.evaluate(classes);
        assertThat(resultado.hasViolation())
                .as("a regra precisa detectar a dependência proibida da fixture")
                .isTrue();
    }
}
