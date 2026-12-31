package example.shop.identity;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;

import example.shop.ShopApplication;
import example.shop.TestDatabase;
import example.shop.TestSignIn;
import java.util.Set;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.web.servlet.mvc.method.RequestMappingInfo;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

/** Calls every endpoint of the application without a sign-in, also the ones that somebody adds tomorrow. */
@SpringBootTest
@Import({TestDatabase.class, TestSignIn.class})
@AutoConfigureMockMvc
class EveryEndpointIsGuardedTest {

    /** A new line here opens an endpoint to everyone. A person decides that, in review. */
    private static final Set<Endpoint> PUBLIC_ENDPOINTS = Set.of(new Endpoint(HttpMethod.GET, "/api/products"));

    private static final String ANY_KEY = "00000000-0000-0000-0000-000000000000";

    record Endpoint(HttpMethod method, String path) {}

    @Autowired
    private MockMvcTester mvc;

    @Autowired
    private RequestMappingHandlerMapping requestMappingHandlerMapping;

    @Test
    void onlyTheListedEndpointsAnswerWithoutASignIn() {
        var openEndpoints = endpointsOfTheApplication().filter(this::answersWithoutASignIn);
        assertThat(openEndpoints).containsExactlyInAnyOrderElementsOf(PUBLIC_ENDPOINTS);
    }

    private Stream<Endpoint> endpointsOfTheApplication() {
        return requestMappingHandlerMapping.getHandlerMethods().entrySet().stream()
                .filter(entry -> isOfTheApplication(entry.getValue().getBeanType()))
                .flatMap(entry -> endpointsOf(entry.getKey()));
    }

    private static boolean isOfTheApplication(Class<?> controller) {
        return controller.getPackageName().startsWith(ShopApplication.class.getPackageName());
    }

    /** A mapping without a method answers every method, and GET stands for them. */
    private static Stream<Endpoint> endpointsOf(RequestMappingInfo mapping) {
        var declaredMethods = mapping.getMethodsCondition().getMethods();
        var methods = declaredMethods.isEmpty()
                ? Set.of(HttpMethod.GET)
                : declaredMethods.stream().map(method -> method.asHttpMethod()).toList();
        return mapping.getPatternValues().stream()
                .flatMap(path -> methods.stream().map(method -> new Endpoint(method, path)));
    }

    private boolean answersWithoutASignIn(Endpoint endpoint) {
        var path = endpoint.path().replaceAll("\\{[^/]+}", ANY_KEY);
        var answer = mvc.method(endpoint.method()).uri(path).with(csrf()).exchange();
        return answer.getResponse().getStatus() != HttpStatus.UNAUTHORIZED.value();
    }
}
