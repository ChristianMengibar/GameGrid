package com.gamegrid.dto;

import java.time.OffsetDateTime;

public record PlatformResponse(
    Long id,
    String name,
    String slug,
    String imageUrl,
    String color,
    Integer displayOrder,
    OffsetDateTime createdAt,
    OffsetDateTime updatedAt
) {
}