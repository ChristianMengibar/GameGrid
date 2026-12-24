package com.gamegrid.config;

import java.nio.file.Path;
import java.nio.file.Paths;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final Path uploadDirectory;

    public WebConfig(
            @Value("${gamegrid.upload.directory}") String directory) {

        this.uploadDirectory = Paths.get(directory)
                .toAbsolutePath()
                .normalize();
    }

    @Override
    public void addResourceHandlers(
            ResourceHandlerRegistry registry) {

        registerImageHandler(registry, "platforms");
        registerImageHandler(registry, "games");
    }

    private void registerImageHandler(
            ResourceHandlerRegistry registry,
            String folder) {

        String location = uploadDirectory
                .resolve(folder)
                .toUri()
                .toString();

        if (!location.endsWith("/")) {
            location += "/";
        }

        registry.addResourceHandler("/api/files/" + folder + "/**")
                .addResourceLocations(location);
    }
}