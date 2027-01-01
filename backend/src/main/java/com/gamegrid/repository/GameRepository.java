package com.gamegrid.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.gamegrid.entity.Game;
import com.gamegrid.enums.GameFormat;
import com.gamegrid.enums.GameStatus;

public interface GameRepository extends JpaRepository<Game, Long> {

    List<Game> findAllByWishlistFalseOrderByNameAsc();

    List<Game> findAllByWishlistTrueOrderByNameAsc();

    List<Game> findAllByPlatformIdAndWishlistFalseOrderByNameAsc(
            Long platformId
    );

    List<Game> findAllByPlatformIdAndFormatAndWishlistFalseOrderByNameAsc(
            Long platformId,
            GameFormat format
    );

    List<Game> findAllByPlatformIdAndStatusAndWishlistFalseOrderByNameAsc(
            Long platformId,
            GameStatus status
    );

    long countByWishlistFalse();

    long countByWishlistTrue();

    long countByStatusAndWishlistFalse(GameStatus status);

    long countByPlatformIdAndWishlistFalse(Long platformId);

    boolean existsByPlatformId(Long platformId);

    boolean existsByNameIgnoreCaseAndPlatformIdAndFormatAndWishlistFalse(
            String name,
            Long platformId,
            GameFormat format
    );

    boolean existsByNameIgnoreCaseAndPlatformIdAndFormatAndWishlistFalseAndIdNot(
            String name,
            Long platformId,
            GameFormat format,
            Long id
    );

    boolean existsByNameIgnoreCaseAndPlatformIdAndWishlistTrue(
            String name,
            Long platformId
    );

    boolean existsByNameIgnoreCaseAndPlatformIdAndWishlistTrueAndIdNot(
            String name,
            Long platformId,
            Long id
    );
}