package example.shop;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

class ModuleBoundaryTest {

    private final ApplicationModules modules = ApplicationModules.of(ShopApplication.class);

    /** Fails on a cycle between modules and on a use of a class that another module keeps internal. */
    @Test
    void modulesUseOnlyThePublicPartOfOtherModules() {
        modules.verify();
    }

    /** A wrong base package finds no module, and the check above would pass unseen. */
    @Test
    void theApplicationHasModules() {
        assertThat(modules.stream()).isNotEmpty();
    }
}
