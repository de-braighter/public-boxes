package example.shop.identity;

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
import org.springframework.modulith.test.ApplicationModuleTest;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@ApplicationModuleTest
@Import({TestDatabase.class, TestSignIn.class})
@AutoConfigureMockMvc
class SignInTest {

    @Autowired
    private MockMvcTester mvc;

    @Test
    void tellsThePageWhoIsSignedIn() {
        var ada = oidcLogin().idToken(token -> token.claim("name", "Ada Lovelace"));
        assertThat(mvc.get().uri("/api/me").with(ada))
                .hasStatus(HttpStatus.OK)
                .bodyJson().isEqualTo("{\"name\": \"Ada Lovelace\"}");
    }

    @Test
    void answersAScriptWith401AndNotWithAPageToSignIn() {
        assertThat(mvc.get().uri("/api/me")).hasStatus(HttpStatus.UNAUTHORIZED).doesNotContainHeader("Location");
    }

    @Test
    void refusesAChangeWithoutTheTokenAgainstForgedRequests() {
        assertThat(mvc.post().uri("/logout").with(oidcLogin())).hasStatus(HttpStatus.FORBIDDEN);
    }

    @Test
    void endsTheSessionOnSignOut() {
        assertThat(mvc.post().uri("/logout").with(oidcLogin()).with(csrf())).hasStatus(HttpStatus.NO_CONTENT);
    }
}
