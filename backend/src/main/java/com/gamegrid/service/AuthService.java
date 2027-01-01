package com.gamegrid.service;

import com.gamegrid.dto.LoginRequest;
import com.gamegrid.dto.RegisterRequest;
import com.gamegrid.dto.UserResponse;
import com.gamegrid.entity.User;
import com.gamegrid.enums.UserRole;
import com.gamegrid.repository.UserRepository;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String dummyPasswordHash;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.dummyPasswordHash =
                passwordEncoder.encode("gamegrid-dummy-password");
    }

    @Transactional
    public UserResponse register(RegisterRequest request) {

        String name = request.name().trim();

        String email = request.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (name.length() < 2) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El nombre debe tener al menos 2 caracteres."
            );
        }

        if (!request.password().equals(
                request.confirmPassword())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Las contraseñas no coinciden."
            );
        }

        if (request.password()
                .getBytes(StandardCharsets.UTF_8).length > 72) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La contraseña no puede superar los 72 bytes."
            );
        }

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No se ha podido registrar este correo electrónico."
            );
        }

        User user = new User();

        user.setName(name);
        user.setEmail(email);
        user.setPasswordHash(
                passwordEncoder.encode(request.password())
        );
        user.setRole(UserRole.USER);
        user.setEnabled(true);

        try {
            User savedUser = userRepository.saveAndFlush(user);
            return toResponse(savedUser);

        } catch (DataIntegrityViolationException exception) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No se ha podido registrar este correo electrónico."
            );
        }
    }

    @Transactional(readOnly = true)
    public UserResponse login(LoginRequest request) {

        String email = request.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (request.password()
                .getBytes(StandardCharsets.UTF_8).length > 72) {

            throw invalidCredentials();
        }

        User user = userRepository
                .findByEmailIgnoreCase(email)
                .orElse(null);

        String passwordHash = user == null
                ? dummyPasswordHash
                : user.getPasswordHash();

        boolean validPassword = passwordEncoder.matches(
                request.password(),
                passwordHash
        );

        if (user == null
                || !validPassword
                || !user.isEnabled()) {

            throw invalidCredentials();
        }

        return toResponse(user);
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(this::invalidCredentials);

        if (!user.isEnabled()) {
            throw invalidCredentials();
        }

        return toResponse(user);
    }

    private ResponseStatusException invalidCredentials() {

        return new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Correo electrónico o contraseña incorrectos."
        );
    }

    private UserResponse toResponse(User user) {

        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getCreatedAt()
        );
    }
}