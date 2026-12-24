package com.gamegrid.dto;

import java.time.OffsetDateTime;

import com.gamegrid.enums.GameFormat;
import com.gamegrid.enums.GameStatus;

public record GameResponse(

        Long id,
        String name,
        Long platformId,
        String platformName,
        String platformSlug,
        String coverUrl,
        GameFormat format,
        GameStatus status,
        boolean wishlist,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt

) {
}