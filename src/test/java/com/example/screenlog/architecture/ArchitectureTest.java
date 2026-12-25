package com.example.screenlog.architecture;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RestController;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.*;
import static com.tngtech.archunit.library.Architectures.layeredArchitecture;

class ArchitectureTest {
    private static final JavaClasses CLASSES = new ClassFileImporter()
            .withImportOption(new ImportOption.DoNotIncludeTests())
            .importPackages("com.example.screenlog");

    @Test
    void layeredArchitectureIsRespected() {
        layeredArchitecture().consideringOnlyDependenciesInLayers()
                .layer("Controllers").definedBy("..web.controller..")
                .layer("Services").definedBy("..service..")
                .layer("Repositories").definedBy("..repository..")
                .layer("Domain").definedBy("..domain..")
                .whereLayer("Controllers").mayNotBeAccessedByAnyLayer()
                .whereLayer("Services").mayOnlyBeAccessedByLayers("Controllers")
                .whereLayer("Repositories").mayOnlyBeAccessedByLayers("Services")
                .whereLayer("Domain").mayOnlyBeAccessedByLayers("Controllers", "Services", "Repositories")
                .check(CLASSES);
    }

    @Test
    void repositoryClassesHaveConsistentNames() {
        classes().that().resideInAPackage("..repository..")
                .should().haveSimpleNameEndingWith("Repository").check(CLASSES);
    }

    @Test
    void mvcControllersLiveInTheControllerPackage() {
        classes().that().areAnnotatedWith(Controller.class).or().areAnnotatedWith(RestController.class)
                .should().resideInAPackage("..web.controller..").check(CLASSES);
    }

    @Test
    void servicesDoNotUseFieldInjection() {
        noFields().that().areDeclaredInClassesThat().resideInAPackage("..service..")
                .should().beAnnotatedWith(Autowired.class).check(CLASSES);
    }
}
