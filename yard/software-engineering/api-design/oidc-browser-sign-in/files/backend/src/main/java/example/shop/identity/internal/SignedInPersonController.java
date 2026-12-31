package example.shop.identity.internal;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Tells the page who is signed in. It never hands out a token. */
@RestController
class SignedInPersonController {

    record SignedInPerson(String name) {}

    @GetMapping("/api/me")
    SignedInPerson readSignedInPerson(@AuthenticationPrincipal OidcUser user) {
        return new SignedInPerson(user.getFullName());
    }
}
