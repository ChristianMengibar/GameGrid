package com.gamegrid.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequest(

    @NotBlank(message = "El correo electrónico es obligatorio")
    @Email(message = "El correo electrónico no es válido")
    @Size(max = 255)
    String email,

    @NotBlank(message = "La contraseña es obligatoria")
    @Size(max = 72)
    String password

) {}