package com.gamegrid.dto;

import com.gamegrid.enums.UserRole;

import java.time.Instant;

public record UserResponse(

    Long id,
    String name,
    String email,
    UserRole role,
    Instant createdAt

) {}