package com.gamegrid.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.gamegrid.dto.GameRequest;
import com.gamegrid.dto.GameResponse;
import com.gamegrid.enums.GameFormat;
import com.gamegrid.enums.GameStatus;
import com.gamegrid.service.GameService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

@RestController
@RequestMapping("/api/games")
public class GameController {

    private final GameService gameService;

    public GameController(GameService gameService) {
        this.gameService = gameService;
    }

    @GetMapping
    public List<GameResponse> findAll() {
        return gameService.findAll();
    }

    @GetMapping("/wishlist")
    public List<GameResponse> findWishlist() {
        return gameService.findWishlist();
    }

    @GetMapping("/platform/{platformId}")
    public List<GameResponse> findByPlatform(
            @PathVariable Long platformId) {

        return gameService.findByPlatform(platformId);
    }

    @GetMapping("/{id}")
    public GameResponse findById(
            @PathVariable Long id) {

        return gameService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public GameResponse create(
            @Valid @RequestBody GameRequest request) {

        return gameService.create(request);
    }

    @PutMapping("/{id}")
    public GameResponse update(
            @PathVariable Long id,
            @Valid @RequestBody GameRequest request) {

        return gameService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @PathVariable Long id) {

        gameService.delete(id);
    }

    @PatchMapping("/{id}/move-to-collection")
    public GameResponse moveToCollection(
            @PathVariable Long id,
            @Valid @RequestBody MoveToCollectionRequest request) {

        return gameService.moveToCollection(
                id,
                request.format(),
                request.status()
        );
    }

    public record MoveToCollectionRequest(

            @NotNull(message = "El formato es obligatorio")
            GameFormat format,

            @NotNull(message = "El estado es obligatorio")
            GameStatus status

    ) {
    }
}