package com.gamegrid.service;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import com.gamegrid.dto.PlatformRequest;
import com.gamegrid.dto.PlatformResponse;
import com.gamegrid.entity.Platform;
import com.gamegrid.exception.DuplicateResourceException;
import com.gamegrid.exception.ResourceNotFoundException;
import com.gamegrid.repository.PlatformRepository;
import com.gamegrid.repository.GameRepository;

@Service
@Transactional(readOnly = true)
public class PlatformService {

    private final PlatformRepository platformRepository;
    private final GameRepository gameRepository;

    public PlatformService(
            PlatformRepository platformRepository,
            GameRepository gameRepository) {

        this.platformRepository = platformRepository;
        this.gameRepository = gameRepository;
    }

    public List<PlatformResponse> findAll() {
        return platformRepository
                .findAllByOrderByDisplayOrderAscIdAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public PlatformResponse findBySlug(String slug) {
        Platform platform = platformRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No se ha encontrado la plataforma: " + slug
                ));

        return toResponse(platform);
    }

    @Transactional
    public PlatformResponse create(PlatformRequest request) {

        String name = request.name().trim();

        if (platformRepository.existsByNameIgnoreCase(name)) {
            throw new DuplicateResourceException(
                    "Ya existe una plataforma con ese nombre"
            );
        }

        String slug = generateSlug(name);

        if (slug.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El nombre no permite generar un identificador válido"
            );
        }

        if (platformRepository.existsBySlug(slug)) {
            throw new DuplicateResourceException(
                    "Ya existe una plataforma con ese identificador"
            );
        }

        Platform platform = new Platform();

        platform.setName(name);
        platform.setSlug(slug);
        platform.setImageUrl(request.imageUrl());

        platform.setColor(
                request.color() != null
                        ? request.color()
                        : "#6750A4"
        );

        platform.setDisplayOrder(
                request.displayOrder() != null
                        ? request.displayOrder()
                        : getNextDisplayOrder()
        );

        Platform savedPlatform = platformRepository.save(platform);

        return toResponse(savedPlatform);
    }

    @Transactional
    public PlatformResponse update(Long id, PlatformRequest request) {

        Platform platform = platformRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No se ha encontrado la plataforma con ID: " + id
                ));

        String name = request.name().trim();

        if (name.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El nombre es obligatorio"
            );
        }

        if (platformRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new DuplicateResourceException(
                    "Ya existe una plataforma con ese nombre"
            );
        }

        platform.setName(name);
        platform.setImageUrl(request.imageUrl());

        if (request.color() != null) {
            platform.setColor(request.color());
        }

        Platform updatedPlatform = platformRepository.save(platform);

        return toResponse(updatedPlatform);
    }

    @Transactional
    public void delete(Long id) {

        Platform platform = platformRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No se ha encontrado la plataforma con ID: " + id
                ));

        if (gameRepository.existsByPlatformId(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No se puede eliminar la plataforma porque tiene "
                    + "videojuegos asociados en la colección "
                    + "o en la lista de deseos."
            );
        }

        platformRepository.delete(platform);
    }

    private int getNextDisplayOrder() {
        return platformRepository
                .findAllByOrderByDisplayOrderAscIdAsc()
                .stream()
                .mapToInt(Platform::getDisplayOrder)
                .max()
                .orElse(0) + 1;
    }

    private String generateSlug(String name) {
        return Normalizer.normalize(name, Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
    }

    private PlatformResponse toResponse(Platform platform) {
        return new PlatformResponse(
                platform.getId(),
                platform.getName(),
                platform.getSlug(),
                platform.getImageUrl(),
                platform.getColor(),
                platform.getDisplayOrder(),
                platform.getCreatedAt(),
                platform.getUpdatedAt()
        );
    }
}