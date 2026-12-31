package example.shop.identity.internal;

import org.springframework.boot.security.autoconfigure.actuate.web.servlet.EndpointRequest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

/** The platform asks for the health without a sign-in. Every other endpoint of Actuator stays closed. */
@Configuration(proxyBeanMethods = false)
class HealthSecurityConfiguration {

    @Bean
    @Order(1)
    SecurityFilterChain healthSecurityFilterChain(HttpSecurity http) {
        return http
                .securityMatcher(EndpointRequest.toAnyEndpoint())
                .authorizeHttpRequests(requests -> requests
                        .requestMatchers(EndpointRequest.to("health")).permitAll()
                        .anyRequest().denyAll())
                .build();
    }
}
