package example.shop;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.client.registration.InMemoryClientRegistrationRepository;
import org.springframework.security.oauth2.core.AuthorizationGrantType;

/** Lets a test build the security of the application without asking an identity provider for its addresses. */
@TestConfiguration(proxyBeanMethods = false)
public class TestSignIn {

    private static final String PROVIDER = "https://identity.example.invalid";

    @Bean
    ClientRegistrationRepository clientRegistrationRepository() {
        return new InMemoryClientRegistrationRepository(ClientRegistration.withRegistrationId("shop")
                .clientId("shop-web")
                .clientSecret("unused")
                .authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE)
                .redirectUri("{baseUrl}/login/oauth2/code/{registrationId}")
                .scope("openid", "profile")
                .authorizationUri(PROVIDER + "/authorize")
                .tokenUri(PROVIDER + "/token")
                .jwkSetUri(PROVIDER + "/keys")
                .build());
    }
}
