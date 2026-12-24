CREATE UNIQUE INDEX uq_games_collection
ON games (
    platform_id,
    LOWER(TRIM(name)),
    format
)
WHERE wishlist = FALSE;

CREATE UNIQUE INDEX uq_games_wishlist
ON games (
    platform_id,
    LOWER(TRIM(name))
)
WHERE wishlist = TRUE;