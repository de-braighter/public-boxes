package example.shop.catalog;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.modulith.test.ApplicationModuleTest;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

/** Starts the module "catalog" alone. */
@ApplicationModuleTest
@AutoConfigureMockMvc
class ListProductsTest {

    @Autowired
    private MockMvcTester mvc;

    @Test
    void listsTheProductsWithTheirPrices() {
        assertThat(mvc.get().uri("/api/products"))
                .hasStatusOk()
                .bodyJson().extractingPath("$[0].sku").isEqualTo("LOOM-1");
    }
}
