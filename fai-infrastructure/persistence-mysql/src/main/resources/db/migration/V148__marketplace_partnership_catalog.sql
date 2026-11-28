ALTER TABLE wardrobe_items ADD COLUMN listing_archived_at DATETIME(6) NULL;

INSERT INTO catalog_products (
    id, brand_id, managed_wardrobe_item_id, negotiation_id, negotiation_started_at, expires_at,
    category, subcategory, product_name, color, material, gender, price_min, price_max, price_currency,
    source_type, source_status, ingestion_status, status, dedup_key, search_text, first_seen_at,
    created_at, updated_at, version
)
SELECT UUID(), b.id, w.id, n.id, w.negotiation_started_at, w.expires_at,
       w.category, w.subcategory, w.name, w.color, w.material, w.sex, w.price, w.price, w.price_currency,
       'VERIFIED_BRAND_PROFILE', 'ACTIVE', 'PERSISTABLE', 'AVAILABLE', CONCAT('brand-wardrobe:', w.id),
       CONCAT_WS(' ', b.name, w.name, w.category, w.subcategory), UTC_TIMESTAMP(6),
       UTC_TIMESTAMP(6), UTC_TIMESTAMP(6), 0
FROM marketplace_negotiations n
JOIN wardrobe_items w ON w.id=n.piece_id AND w.negotiation_id=n.id AND w.physical_store_item_id=n.store_id
JOIN physical_stores s ON s.id=n.store_id
JOIN brands b ON b.id=s.brand_id
JOIN brand_profiles bp ON bp.id=b.brand_profile_id AND bp.approval_status='APROVADO'
JOIN users seller ON seller.id=bp.owner_user_id AND seller.verified AND seller.status='ACTIVE'
LEFT JOIN catalog_products existing ON existing.managed_wardrobe_item_id=w.id
WHERE existing.id IS NULL AND n.status='ACCEPTED' AND n.expires_at>UTC_TIMESTAMP(6)
  AND w.for_sale AND w.visibility='PUBLIC' AND w.moderation_status='APPROVED'
  AND w.availability_status<>'ARCHIVED';
