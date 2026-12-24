package com.gamegrid.service;

import java.time.ZoneOffset;
import java.util.List;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.gamegrid.dto.GameRequest;
import com.gamegrid.dto.GameResponse;
import com.gamegrid.entity.Game;
import com.gamegrid.entity.Platform;
import com.gamegrid.enums.GameFormat;
import com.gamegrid.enums.GameStatus;
import com.gamegrid.exception.ResourceNotFoundException;
import com.gamegrid.repository.GameRepository;
import com.gamegrid.repository.PlatformRepository;

@Service
@Transactional(readOnly = true)
public class GameService {

    private final GameRepository gameRepository;
    private final PlatformRepository platformRepository;

    public GameService(
            GameRepository gameRepository,
            PlatformRepository platformRepository) {

        this.gameRepository = gameRepository;
        this.platformRepository = platformRepository;
    }

    public List<GameResponse> findAll() {
        return gameRepository
                .findAllByWishlistFalseOrderByNameAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<GameResponse> findWishlist() {
        return gameRepository
                .findAllByWishlistTrueOrderByNameAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<GameResponse> findByPlatform(Long platformId) {

        findPlatform(platformId);

        return gameRepository
                .findAllByPlatformIdAndWishlistFalseOrderByNameAsc(
                        platformId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public GameResponse findById(Long id) {
        return toResponse(findGame(id));
    }

    @Transactional
    public GameResponse create(GameRequest request) {

        Game game = new Game();

        applyRequest(game, request);

        return saveGame(game);
    }

    @Transactional
    public GameResponse update(
            Long id,
            GameRequest request) {

        Game game = findGame(id);

        applyRequest(game, request);

        return saveGame(game);
    }

    @Transactional
    public void delete(Long id) {

        Game game = findGame(id);

        gameRepository.delete(game);
    }

    @Transactional
    public GameResponse moveToCollection(
            Long id,
            GameFormat format,
            GameStatus status) {

        Game game = findGame(id);

        if (!game.isWishlist()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El videojuego ya pertenece a tu colección.");
        }

        if (format == null || status == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Debes seleccionar el formato y el estado.");
        }

        validateDuplicate(
                game.getId(),
                game.getName(),
                game.getPlatform().getId(),
                format,
                false
        );

        game.setWishlist(false);
        game.setFormat(format);
        game.setStatus(status);

        return saveGame(game);
    }

    private void applyRequest(
            Game game,
            GameRequest request) {

        Platform platform =
                findPlatform(request.platformId());

        String name = request.name().trim();

        if (!request.wishlist()
                && (request.format() == null
                || request.status() == null)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El formato y el estado son obligatorios.");
        }

        validateDuplicate(
                game.getId(),
                name,
                platform.getId(),
                request.format(),
                request.wishlist()
        );

        game.setName(name);
        game.setPlatform(platform);
        game.setCoverUrl(request.coverUrl());
        game.setWishlist(request.wishlist());

        if (request.wishlist()) {
            game.setFormat(null);
            game.setStatus(null);
        } else {
            game.setFormat(request.format());
            game.setStatus(request.status());
        }
    }

    private void validateDuplicate(
            Long id,
            String name,
            Long platformId,
            GameFormat format,
            boolean wishlist) {

        boolean exists;

        if (wishlist) {

            if (id == null) {
                exists = gameRepository
                        .existsByNameIgnoreCaseAndPlatformIdAndWishlistTrue(
                                name,
                                platformId
                        );
            } else {
                exists = gameRepository
                        .existsByNameIgnoreCaseAndPlatformIdAndWishlistTrueAndIdNot(
                                name,
                                platformId,
                                id
                        );
            }

            if (exists) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Este videojuego ya está en tu lista de deseos.");
            }

        } else {

            if (id == null) {
                exists = gameRepository
                        .existsByNameIgnoreCaseAndPlatformIdAndFormatAndWishlistFalse(
                                name,
                                platformId,
                                format
                        );
            } else {
                exists = gameRepository
                        .existsByNameIgnoreCaseAndPlatformIdAndFormatAndWishlistFalseAndIdNot(
                                name,
                                platformId,
                                format,
                                id
                        );
            }

            if (exists) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Ya tienes este videojuego en la misma plataforma y formato.");
            }
        }
    }

    private GameResponse saveGame(Game game) {

        try {
            return toResponse(
                    gameRepository.saveAndFlush(game));

        } catch (DataIntegrityViolationException exception) {

            Throwable cause = exception.getMostSpecificCause();
            String message = cause.getMessage();

            if (message != null
                    && (message.contains("uq_games_collection")
                    || message.contains("uq_games_wishlist"))) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Este videojuego ya está registrado.",
                        exception
                );
            }

            throw exception;
        }
    }

    private Game findGame(Long id) {

        return gameRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "No se ha encontrado el videojuego: "
                                        + id));
    }

    private Platform findPlatform(Long id) {

        return platformRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "No se ha encontrado la plataforma: "
                                        + id));
    }

    private GameResponse toResponse(Game game) {

        return new GameResponse(
                game.getId(),
                game.getName(),
                game.getPlatform().getId(),
                game.getPlatform().getName(),
                game.getPlatform().getSlug(),
                game.getCoverUrl(),
                game.getFormat(),
                game.getStatus(),
                game.isWishlist(),
                game.getCreatedAt().atOffset(ZoneOffset.UTC),
                game.getUpdatedAt().atOffset(ZoneOffset.UTC)
        );
    }
}