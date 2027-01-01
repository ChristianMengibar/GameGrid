package com.gamegrid.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.gamegrid.dto.PlatformRequest;
import com.gamegrid.dto.PlatformResponse;
import com.gamegrid.service.PlatformService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/platforms")
public class PlatformController {

    private final PlatformService platformService;

    public PlatformController(PlatformService platformService) {
        this.platformService = platformService;
    }

    @GetMapping
    public List<PlatformResponse> findAll() {
        return platformService.findAll();
    }

    @GetMapping("/{slug}")
    public PlatformResponse findBySlug(@PathVariable String slug) {
        return platformService.findBySlug(slug);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PlatformResponse create(
            @Valid @RequestBody PlatformRequest request) {

        return platformService.create(request);
    }

    @PutMapping("/{id}")
    public PlatformResponse update(
            @PathVariable Long id,
            @Valid @RequestBody PlatformRequest request) {

        return platformService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        platformService.delete(id);
    }
}