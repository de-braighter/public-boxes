package example.shop.page.internal;

import java.io.IOException;
import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

/** Serves the built Angular page, so page and backend share one address and are released together. */
@Configuration(proxyBeanMethods = false)
class PageConfiguration implements WebMvcConfigurer {

    private static final String START_FILE = "index.html";
    private static final Duration ONE_YEAR = Duration.ofDays(365);

    private final String pageLocation;

    PageConfiguration(@Value("${shop.page-location:file:page/}") String pageLocation) {
        this.pageLocation = pageLocation;
    }

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        registry.addViewController("/").setViewName("forward:/" + START_FILE);
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Angular puts a hash of the content into these names, so a file never changes under its name.
        registry.addResourceHandler("/*.js", "/*.css", "/media/**")
                .addResourceLocations(pageLocation)
                .setCacheControl(CacheControl.maxAge(ONE_YEAR).cachePublic().immutable());
        registry.addResourceHandler("/**")
                .addResourceLocations(pageLocation)
                .setCacheControl(CacheControl.noCache())
                .resourceChain(false)
                .addResolver(new StartFileForPages());
    }

    /** Someone who opens /order directly gets the start file, and Angular shows the page. An unknown API path stays 404. */
    private static class StartFileForPages extends PathResourceResolver {

        @Override
        protected Resource getResource(String path, Resource location) throws IOException {
            var file = super.getResource(path, location);
            var isPageOfAngular = !path.startsWith("api/") && !path.contains(".");
            return file == null && isPageOfAngular ? super.getResource(START_FILE, location) : file;
        }
    }
}
