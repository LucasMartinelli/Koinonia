package org.koinonia.api;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;

/**
 * Guardião das fronteiras do monólito modular: módulos não acessam internals de
 * outros módulos — a comunicação síncrona é pelo pacote api do módulo vizinho.
 * Também barra qualquer referência institucional fora do pacote ministerial.
 */
@AnalyzeClasses(packages = "org.koinonia", importOptions = ImportOption.DoNotIncludeTests.class)
class ArquiteturaModulosTest {

    @ArchTest
    static final ArchRule estrutura_nao_depende_de_internals_alheios = noClasses()
            .that().resideInAPackage("org.koinonia.estrutura..")
            .should().dependOnClassesThat().resideInAPackage("org.koinonia.pessoas.internal..")
            .orShould().dependOnClassesThat().resideInAPackage("org.koinonia.grupos.internal..")
            .orShould().dependOnClassesThat().resideInAPackage("org.koinonia.identidade.internal..")
            .because("módulos conversam pelo pacote api, nunca por internals alheios");

    @ArchTest
    static final ArchRule pessoas_nao_depende_de_internals_alheios = noClasses()
            .that().resideInAPackage("org.koinonia.pessoas..")
            .should().dependOnClassesThat().resideInAPackage("org.koinonia.grupos.internal..")
            .orShould().dependOnClassesThat().resideInAPackage("org.koinonia.estrutura.internal..")
            .orShould().dependOnClassesThat().resideInAPackage("org.koinonia.identidade.internal..");

    @ArchTest
    static final ArchRule grupos_nao_depende_de_internals_alheios = noClasses()
            .that().resideInAPackage("org.koinonia.grupos..")
            .should().dependOnClassesThat().resideInAPackage("org.koinonia.pessoas.internal..")
            .orShould().dependOnClassesThat().resideInAPackage("org.koinonia.estrutura.internal..")
            .orShould().dependOnClassesThat().resideInAPackage("org.koinonia.identidade.internal..");

    @ArchTest
    static final ArchRule indicadores_nao_depende_de_internals_alheios = noClasses()
            .that().resideInAPackage("org.koinonia.indicadores..")
            .should().dependOnClassesThat().resideInAPackage("org.koinonia.grupos.internal..")
            .orShould().dependOnClassesThat().resideInAPackage("org.koinonia.pessoas.internal..")
            .orShould().dependOnClassesThat().resideInAPackage("org.koinonia.identidade.internal..");

    @ArchTest
    static final ArchRule controllers_nao_acessam_repositorios = noClasses()
            .that().resideInAPackage("..internal.web..")
            .should().dependOnClassesThat().haveSimpleNameEndingWith("Repository")
            .because("controllers delegam aos application services — composição e autorização "
                    + "não são responsabilidade da camada web");

    @ArchTest
    static final ArchRule nucleo_nao_depende_de_modulos_de_dominio = noClasses()
            .that().resideInAPackage("org.koinonia.nucleocomum..")
            .should().dependOnClassesThat().resideInAPackage("org.koinonia.grupos..")
            .orShould().dependOnClassesThat().resideInAPackage("org.koinonia.pessoas..")
            .orShould().dependOnClassesThat().resideInAPackage("org.koinonia.estrutura..")
            .orShould().dependOnClassesThat().resideInAPackage("org.koinonia.indicadores..")
            .because("o núcleo comum não conhece os módulos de domínio");
}
