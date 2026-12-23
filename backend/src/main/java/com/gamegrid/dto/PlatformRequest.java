package com.gamegrid.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;

public record PlatformRequest(

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 100)
    String name,

    @Size(max = 500)
    String imageUrl,

    @Pattern(
        regexp = "^#[0-9A-Fa-f]{6}$",
        message = "El color debe tener formato hexadecimal"
    )
    String color,

    @PositiveOrZero
    Integer displayOrder

) {
}