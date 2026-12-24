package com.gamegrid.dto;

import com.gamegrid.enums.GameFormat;
import com.gamegrid.enums.GameStatus;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record GameRequest(

        @NotBlank(message = "El nombre es obligatorio")
        @Size(max = 200)
        String name,

        @NotNull(message = "La plataforma es obligatoria")
        Long platformId,

        @Size(max = 500)
        String coverUrl,

        GameFormat format,

        GameStatus status,

        boolean wishlist

) {
}