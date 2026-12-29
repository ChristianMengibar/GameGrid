package com.gamegrid.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.gamegrid.entity.Platform;

public interface PlatformRepository extends JpaRepository<Platform, Long> {

    List<Platform> findAllByOrderByDisplayOrderAscIdAsc();

    Optional<Platform> findBySlug(String slug);

    boolean existsByNameIgnoreCase(String name);

    boolean existsBySlug(String slug);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);
}