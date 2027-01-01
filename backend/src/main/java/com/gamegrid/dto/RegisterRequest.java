package com.gamegrid.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(

    @NotBlank(message = "El nombre es obligatorio")
    @Size(min = 2, max = 100,
        message = "El nombre debe tener entre 2 y 100 caracteres")
    String name,

    @NotBlank(message = "El correo electrónico es obligatorio")
    @Email(message = "El correo electrónico no es válido")
    @Size(max = 255,
        message = "El correo electrónico es demasiado largo")
    String email,

    @NotBlank(message = "La contraseña es obligatoria")
    @Size(min = 8, max = 72,
        message = "La contraseña debe tener entre 8 y 72 caracteres")
    String password,

    @NotBlank(message = "Debes confirmar la contraseña")
    @Size(max = 72)
    String confirmPassword

) {}