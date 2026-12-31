package example.shop.order;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.oidcLogin;

import example.shop.TestDatabase;
import example.shop.TestSignIn;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.modulith.test.ApplicationModuleTest;
import org.springframework.modulith.test.ApplicationModuleTest.BootstrapMode;
import org.springframework.modulith.test.AssertablePublishedEvents;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

/** Starts the module "order" with the modules that it uses directly, not the whole application. */
@ApplicationModuleTest(mode = BootstrapMode.DIRECT_DEPENDENCIES)
@Import({TestDatabase.class, TestSignIn.class})
@AutoConfigureMockMvc
class PlaceOrderTest {

    @Autowired
    private MockMvcTester mvc;

    @Test
    void placesAnOrderAndTellsOtherModules(AssertablePublishedEvents events) {
        assertThat(postOrder("{\"sku\": \"LOOM-1\", \"quantity\": 2}"))
                .hasStatus(HttpStatus.CREATED)
                .bodyJson().extractingPath("$.total").isEqualTo(498.00);
        assertThat(events).contains(OrderPlaced.class).matching(OrderPlaced::sku, "LOOM-1"::equals);
    }

    @Test
    void answersAnUnknownProductAsAProblemDocument() {
        assertThat(postOrder("{\"sku\": \"NONE\", \"quantity\": 1}"))
                .hasStatus(HttpStatus.UNPROCESSABLE_CONTENT)
                .hasContentType(MediaType.APPLICATION_PROBLEM_JSON);
    }

    @Test
    void refusesAQuantityBelowOne() {
        assertThat(postOrder("{\"sku\": \"LOOM-1\", \"quantity\": 0}"))
                .hasStatus(HttpStatus.BAD_REQUEST)
                .hasContentType(MediaType.APPLICATION_PROBLEM_JSON);
    }

    private MockMvcTester.MockMvcRequestBuilder postOrder(String body) {
        return mvc.post().uri("/api/orders").with(oidcLogin()).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(body);
    }
}
