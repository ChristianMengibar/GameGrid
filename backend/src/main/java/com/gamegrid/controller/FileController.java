package com.gamegrid.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.gamegrid.service.FileStorageService;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private final FileStorageService fileStorageService;

    public FileController(
            FileStorageService fileStorageService) {

        this.fileStorageService = fileStorageService;
    }

    @PostMapping(
            value = "/platforms",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> uploadPlatformImage(
            @RequestParam("file") MultipartFile file) {

        String imageUrl =
                fileStorageService.storePlatformImage(file);

        return Map.of("imageUrl", imageUrl);
    }

    @PostMapping(
            value = "/games",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> uploadGameImage(
            @RequestParam("file") MultipartFile file) {

        String imageUrl =
                fileStorageService.storeGameImage(file);

        return Map.of("imageUrl", imageUrl);
    }
}