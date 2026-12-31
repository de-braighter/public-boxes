package example.shop;

import java.time.Duration;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.test.context.DynamicPropertyRegistrar;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.containers.wait.strategy.Wait;
import org.testcontainers.utility.MountableFile;

/** A real identity provider for work on this computer and for the browser tests. The person is "ada", password "ada". */
@TestConfiguration(proxyBeanMethods = false)
public class TestIdentityProvider {

    private static final int PORT = 8080;
    private static final String REALM_FILE = "/opt/keycloak/data/import/shop-realm.json";
    private static final Duration START_TIMEOUT = Duration.ofMinutes(3);

    @Bean
    GenericContainer<?> keycloak() {
        return new GenericContainer<>("keycloak/keycloak:26.5")
                .withCommand("start-dev", "--import-realm")
                .withCopyFileToContainer(MountableFile.forClasspathResource("shop-realm.json"), REALM_FILE)
                .withExposedPorts(PORT)
                .waitingFor(Wait.forHttp("/realms/shop").forPort(PORT).withStartupTimeout(START_TIMEOUT));
    }

    @Bean
    DynamicPropertyRegistrar signInProperties(GenericContainer<?> keycloak) {
        return registry -> {
            registry.add("SIGN_IN_ISSUER", () -> "http://localhost:" + keycloak.getMappedPort(PORT) + "/realms/shop");
            registry.add("SIGN_IN_CLIENT_ID", () -> "shop-web");
            registry.add("SIGN_IN_CLIENT_SECRET", () -> "only-for-this-computer");
        };
    }
}
