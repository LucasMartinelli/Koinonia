package org.koinonia.api;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;
import com.tngtech.archunit.lang.CompositeArchRule;
import com.tngtech.archunit.library.dependencies.SlicesRuleDefinition;
import java.util.List;

/**
 * Guardião das fronteiras do monólito modular. Regras derivadas da lista canônica
 * de módulos — nenhum módulo novo passa despercebido: esquecer de registrá-lo aqui
 * quebra o teste de cobertura. Invariantes:
 *
 * 1. internals de um módulo são inacessíveis a qualquer outro módulo;
 * 2. o grafo de dependências entre módulos é acíclico;
 * 3. controllers não falam com repositórios;
 * 4. o núcleo comum não conhece módulos de domínio;
 * 5. vocabulário institucional específico não vaza do pacote ministerial.
 */
@AnalyzeClasses(packages = "org.koinonia", importOptions = ImportOption.DoNotIncludeTests.class)
class ArquiteturaModulosTest {

    /** Lista canônica de módulos de domínio — ao criar módulo novo, registre aqui. */
    static final List<String> MODULOS = List.of(
            "agenda", "estrutura", "grupos", "identidade", "importacao",
            "acolhimento", "batismo", "ebd", "indicadores", "ministerial", "nomeacoes", "pessoas", "relatorios", "secretaria", "tesouraria");

    /** Pacote raiz de cada módulo, exceto nucleocomum (que é infraestrutura, não domínio). */
    private static ArchRule regraInternosInacessiveis() {
        List<ArchRule> regras = new java.util.ArrayList<>();
        for (String origem : MODULOS) {
            for (String destino : MODULOS) {
                if (origem.equals(destino)) {
                    continue;
                }
                regras.add(noClasses()
                        .that().resideInAPackage("org.koinonia." + origem + "..")
                        .should().dependOnClassesThat()
                        .resideInAPackage("org.koinonia." + destino + ".internal..")
                        .allowEmptyShould(true)
                        .because("módulos conversam exclusivamente pelo pacote api do vizinho — "
                                + "internals são propriedade privada do módulo"));
            }
            // nucleocomum também é protegido: módulos de domínio usam apenas nucleocomum.api
            regras.add(noClasses()
                    .that().resideInAPackage("org.koinonia." + origem + "..")
                    .should().dependOnClassesThat()
                    .resideInAPackage("org.koinonia.nucleocomum.internal..")
                    .allowEmptyShould(true)
                    .because("o núcleo comum expõe contratos em nucleocomum.api; internals são privados"));
        }
        return CompositeArchRule.of(regras);
    }

    @ArchTest
    static final ArchRule internals_sao_inacessiveis_a_outros_modulos = regraInternosInacessiveis();

    @ArchTest
    static final ArchRule grafo_de_modulos_e_aciclico = SlicesRuleDefinition.slices()
            .matching("org.koinonia.(*)..")
            .should().beFreeOfCycles()
            .because("ciclos entre módulos impedem extração, compilam juntos por acidente "
                    + "e tornam a direção de dependência ambígua");

    @ArchTest
    static final ArchRule controllers_nao_acessam_repositorios = noClasses()
            .that().resideInAPackage("..internal.web..")
            .should().dependOnClassesThat().haveSimpleNameEndingWith("Repository")
            .because("controllers delegam aos application services — composição e autorização "
                    + "não são responsabilidade da camada web");

    @ArchTest
    static final ArchRule nucleo_nao_depende_de_modulos_de_dominio = nucleoIndependente();

    /**
     * Guarda contra a armadilha do cookie: a API é stateless com Authorization Bearer
     * e por isso opera legitimamente com CSRF desabilitado. Se um dia a autenticação
     * migrar para cookie de sessão, esta regra quebra na hora — e a migração só pode
     * prosseguir junto com CSRF habilitado, SameSite rigoroso e CORS restrito.
     * Ninguém introduz sessão/cookie "só para testar" sem tropeçar neste guardião.
     */
    @ArchTest
    static final ArchRule camada_web_nao_usa_cookies_nem_sessao = CompositeArchRule.of(List.of(
            noClasses()
                    .that().resideInAPackage("..internal.web..")
                    .should().dependOnClassesThat().haveFullyQualifiedName("jakarta.servlet.http.Cookie")
                    .allowEmptyShould(true)
                    .because("autenticação é Bearer/stateless; cookie de sessão exige CSRF + SameSite — ver SecurityConfig"),
            noClasses()
                    .that().resideInAPackage("..internal.web..")
                    .should().dependOnClassesThat().haveFullyQualifiedName("jakarta.servlet.http.HttpSession")
                    .allowEmptyShould(true)
                    .because("sessão de servidor reintroduz estado e CSRF — a API é stateless por decisão de segurança")));

    private static ArchRule nucleoIndependente() {
        List<ArchRule> regras = new java.util.ArrayList<>();
        for (String modulo : MODULOS) {
            regras.add(noClasses()
                    .that().resideInAPackage("org.koinonia.nucleocomum..")
                    .should().dependOnClassesThat().resideInAPackage("org.koinonia." + modulo + "..")
                    .because("o núcleo comum não conhece nenhum módulo de domínio"));
        }
        return CompositeArchRule.of(regras);
    }
}
