package example.hexagon;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;

/**
 * Boundary rules of a three-zone hexagon (concept-archunit-boundary-tests).
 * Set the package of the application in @AnalyzeClasses; the rules hold for one hexagon at the
 * root as well as for one hexagon per module, such as example.order.domain.model.
 */
@AnalyzeClasses(packages = "example.hexagon", importOptions = ImportOption.DoNotIncludeTests.class)
class HexagonBoundaryTest {

    private static final String JAVA_PLATFORM = "java..";
    private static final String DOMAIN_MODEL = "..domain.model..";
    private static final String DOMAIN_SERVICE = "..domain.service..";
    private static final String PORT = "..port..";
    private static final String ADAPTER_IN = "..adapter.in..";
    private static final String ADAPTER_OUT = "..adapter.out..";

    /** Fails without any class in the zone too, so a wrong package above cannot pass unseen. */
    @ArchTest
    static final ArchRule DOMAIN_MODEL_KNOWS_ONLY_ITSELF =
            classes()
                    .that().resideInAPackage(DOMAIN_MODEL)
                    .should().onlyDependOnClassesThat()
                    .resideInAnyPackage(DOMAIN_MODEL, JAVA_PLATFORM);

    @ArchTest
    static final ArchRule PORTS_KNOW_ONLY_THE_DOMAIN_MODEL =
            classes()
                    .that().resideInAPackage(PORT)
                    .should().onlyDependOnClassesThat()
                    .resideInAnyPackage(PORT, DOMAIN_MODEL, JAVA_PLATFORM)
                    .allowEmptyShould(true);

    @ArchTest
    static final ArchRule DOMAIN_SERVICES_KNOW_ONLY_PORTS_AND_THE_DOMAIN_MODEL =
            classes()
                    .that().resideInAPackage(DOMAIN_SERVICE)
                    .should().onlyDependOnClassesThat()
                    .resideInAnyPackage(DOMAIN_SERVICE, PORT, DOMAIN_MODEL, JAVA_PLATFORM)
                    .allowEmptyShould(true);

    @ArchTest
    static final ArchRule INBOUND_ADAPTERS_DO_NOT_REACH_OUTBOUND_ADAPTERS =
            noClasses()
                    .that().resideInAPackage(ADAPTER_IN)
                    .should().dependOnClassesThat().resideInAPackage(ADAPTER_OUT)
                    .allowEmptyShould(true);

    @ArchTest
    static final ArchRule OUTBOUND_ADAPTERS_DO_NOT_REACH_INBOUND_ADAPTERS =
            noClasses()
                    .that().resideInAPackage(ADAPTER_OUT)
                    .should().dependOnClassesThat().resideInAPackage(ADAPTER_IN)
                    .allowEmptyShould(true);
}
