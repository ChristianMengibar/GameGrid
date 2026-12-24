package com.gamegrid.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class FileStorageService {

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    private final Path uploadDirectory;

    public FileStorageService(
            @Value("${gamegrid.upload.directory}") String directory) {

        this.uploadDirectory = Paths.get(directory)
                .toAbsolutePath()
                .normalize();
    }

    public String storePlatformImage(MultipartFile file) {
        return storeImage(file, "platforms");
    }

    public String storeGameImage(MultipartFile file) {
        return storeImage(file, "games");
    }

    private String storeImage(MultipartFile file, String folder) {

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Debes seleccionar una imagen.");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.PAYLOAD_TOO_LARGE,
                    "La imagen no puede superar los 5 MB.");
        }

        try {
            String extension = validateImage(file);

            Path targetDirectory =
                    uploadDirectory.resolve(folder);

            Files.createDirectories(targetDirectory);

            String fileName = UUID.randomUUID()
                    + "." + extension;

            Path destination =
                    targetDirectory.resolve(fileName);

            file.transferTo(destination);

            return "/api/files/" + folder + "/" + fileName;

        } catch (IOException exception) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "No se ha podido guardar la imagen.",
                    exception);
        }
    }

    private String validateImage(MultipartFile file)
            throws IOException {

        try (ImageInputStream input =
                ImageIO.createImageInputStream(
                        file.getInputStream())) {

            if (input == null) {
                throw invalidImage();
            }

            var readers = ImageIO.getImageReaders(input);

            if (!readers.hasNext()) {
                throw invalidImage();
            }

            ImageReader reader = readers.next();

            try {
                reader.setInput(input);

                String format = reader.getFormatName()
                        .toLowerCase(java.util.Locale.ROOT);

                String extension = switch (format) {
                    case "png" -> "png";
                    case "jpeg", "jpg" -> "jpg";
                    default -> throw invalidImage();
                };

                int width = reader.getWidth(0);
                int height = reader.getHeight(0);

                if (width <= 0 || height <= 0
                        || width > 4096 || height > 4096) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Dimensiones de imagen no válidas.");
                }

                reader.read(0);

                return extension;

            } finally {
                reader.dispose();
            }
        } catch (IOException exception) {
            throw invalidImage();
        }
    }

    private ResponseStatusException invalidImage() {
        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Solo se permiten imágenes PNG y JPG válidas.");
    }
}