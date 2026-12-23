package io.hexlet.calendar.controller;

import java.io.IOException;
import java.time.Duration;
import java.util.regex.Pattern;
import org.jspecify.annotations.Nullable;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

/**
 * Serves the frontend that the build puts into the jar (ADR-0004). Pages are drawn by the frontend,
 * so every address that may be a page, even an unknown one, gets {@code index.html}. In development
 * there is no frontend here, Vite serves it.
 */
@Configuration
class FrontendServing implements WebMvcConfigurer {

  @Override
  public void addViewControllers(ViewControllerRegistry registry) {
    registry.addViewController("/").setViewName("forward:/index.html");
  }

  @Override
  public void addResourceHandlers(ResourceHandlerRegistry registry) {
    // The names of these files contain a hash of their content.
    registry
        .addResourceHandler("/assets/**")
        .addResourceLocations("classpath:/static/assets/")
        .setCacheControl(CacheControl.maxAge(Duration.ofDays(365)).immutable());

    // Always asked for anew. The modification time is the one of the jar, so after a return to an
    // older version the browser would be told that its newer page is still good.
    registry
        .addResourceHandler("/**")
        .addResourceLocations("classpath:/static/")
        .setCacheControl(CacheControl.noCache())
        .setUseLastModified(false)
        .resourceChain(false)
        .addResolver(new PageResolver());
  }

  private static class PageResolver extends PathResourceResolver {

    /**
     * The API, the actuator, and files: their last part has a dot. The path may still begin with
     * {@code ./} or a second slash.
     */
    private static final Pattern NOT_A_PAGE =
        Pattern.compile("[./]*(api|actuator|assets)(/.*)?|(.*/)?[^/]*\\.[^/]*/?");

    @Override
    protected @Nullable Resource getResource(String path, Resource location) throws IOException {
      if (NOT_A_PAGE.matcher(path).matches()) {
        return super.getResource(path, location);
      }
      return super.getResource("index.html", location);
    }
  }
}
