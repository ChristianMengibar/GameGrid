UPDATE platforms
SET image_url = '/images/platforms/ps5.png',
    updated_at = CURRENT_TIMESTAMP
WHERE slug = 'ps5';

UPDATE platforms
SET image_url = '/images/platforms/nsw1.png',
    updated_at = CURRENT_TIMESTAMP
WHERE slug = 'switch';

UPDATE platforms
SET image_url = '/images/platforms/nsw2.png',
    updated_at = CURRENT_TIMESTAMP
WHERE slug = 'switch-2';

UPDATE platforms
SET image_url = '/images/platforms/xbox.png',
    updated_at = CURRENT_TIMESTAMP
WHERE slug = 'xbox-series-x';