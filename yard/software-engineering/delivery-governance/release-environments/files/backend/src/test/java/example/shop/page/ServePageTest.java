package example.shop.page;

import static org.assertj.core.api.Assertions.assertThat;

import example.shop.TestDatabase;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@SpringBootTest(properties = "shop.page-location=classpath:/page/")
@Import(TestDatabase.class)
@AutoConfigureMockMvc
class ServePageTest {

    @Autowired
    private MockMvcTester mvc;

    @ParameterizedTest
    @ValueSource(strings = {"/index.html", "/order", "/order/history"})
    void opensThePageAtEachOfItsAddresses(String address) {
        assertThat(mvc.get().uri(address)).hasStatusOk().hasContentTypeCompatibleWith(MediaType.TEXT_HTML)
                .headers().hasValue(HttpHeaders.CACHE_CONTROL, "no-cache");
    }

    @Test
    void letsTheBrowserKeepFilesWithAHashInTheirName() {
        assertThat(mvc.get().uri("/main-ABC123.js")).hasStatusOk()
                .headers().hasValue(HttpHeaders.CACHE_CONTROL, "max-age=31536000, public, immutable");
    }

    @ParameterizedTest
    @ValueSource(strings = {"/main-OLD.js", "/.env"})
    void answersAMissingFileWith404(String address) {
        assertThat(mvc.get().uri(address)).hasStatus(404);
    }
}
