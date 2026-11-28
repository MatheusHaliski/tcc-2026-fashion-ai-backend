package br.com.fashionai.application.marketplace;

import br.com.fashionai.domain.model.PhysicalStore;
import br.com.fashionai.domain.model.WardrobeItem;
import br.com.fashionai.domain.repository.PhysicalStoreRepository;
import br.com.fashionai.domain.repository.WardrobeItemRepository;
import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Component
class StoreCardEnrichment {
    private static final String ACTIVE_STORE_ITEMS = """
                    FROM physical_stores s
                    JOIN brands b ON b.id = s.brand_id
                    JOIN brand_profiles bp ON bp.id = b.brand_profile_id AND bp.approval_status = 'APROVADO'
                    JOIN users shop_owner ON shop_owner.id = bp.owner_user_id
                    JOIN wardrobe_items w ON w.physical_store_item_id = s.id
                    JOIN users owner ON owner.id = w.user_id
                    LEFT JOIN marketplace_negotiations n ON n.id = w.negotiation_id AND n.piece_id = w.id
                    WHERE shop_owner.verified AND shop_owner.status = 'ACTIVE'
                      AND owner.status = 'ACTIVE' AND w.for_sale AND w.visibility = 'PUBLIC'
                      AND w.moderation_status = 'APPROVED' AND w.availability_status = 'AVAILABLE'
                      AND (w.expires_at IS NULL OR w.expires_at > UTC_TIMESTAMP(6))
                      AND (w.user_id = bp.owner_user_id OR (n.store_id = s.id AND n.status = 'ACCEPTED' AND n.expires_at = w.expires_at
                                                           AND n.expires_at > UTC_TIMESTAMP(6)))
            """;

    private final EntityManager entities;
    private final WardrobeItemRepository pieces;
    private final PhysicalStoreRepository stores;

    StoreCardEnrichment(EntityManager entities, WardrobeItemRepository pieces, PhysicalStoreRepository stores) {
        this.entities = entities;
        this.pieces = pieces;
        this.stores = stores;
    }

    List<PhysicalStoreView> views(List<PhysicalStore> stores) {
        if (stores.isEmpty()) return List.of();
        Map<UUID, StoreCardSummary> summaries = summaries(stores);
        return stores.stream().map(store -> PhysicalStoreView.from(
                store, summaries.getOrDefault(store.getId(), StoreCardSummary.EMPTY))).toList();
    }

    StorePage filtered(String name, String brand, String region, String map, GalleryStoreFilter filter, int page) {
        @SuppressWarnings("unchecked")
        List<Object[]> matches = entities.createNativeQuery("""
                SELECT DISTINCT s.id, s.name
                """ + ACTIVE_STORE_ITEMS + """
                  AND (:map = '' OR s.map_id IN (SELECT id FROM marketplace_maps WHERE slug = :map))
                  AND (:name = '' OR LOCATE(LOWER(:name), LOWER(s.name)) > 0)
                  AND (:brand = '' OR LOCATE(LOWER(:brand), LOWER(b.name)) > 0)
                  AND (:region = '' OR LOCATE(LOWER(:region), LOWER(CONCAT_WS(' ', s.city, s.region, s.country))) > 0)
                  AND (:exclusive = FALSE OR w.aura_metamorphose_status = 'SPECIAL')
                  AND (:priced = FALSE OR w.price_currency = :currency)
                  AND (:minPrice IS NULL OR w.price >= :minPrice)
                  AND (:maxPrice IS NULL OR w.price <= :maxPrice)
                ORDER BY s.name, s.id
                """).setParameter("map", map).setParameter("exclusive", filter.exclusive())
                .setParameter("name", name).setParameter("brand", brand).setParameter("region", region)
                .setParameter("priced", filter.minPrice() != null || filter.maxPrice() != null)
                .setParameter("currency", filter.currency())
                .setParameter("minPrice", filter.minPrice()).setParameter("maxPrice", filter.maxPrice())
                .setFirstResult(Math.min(Math.max(0, page), Integer.MAX_VALUE / 48) * 48).setMaxResults(49)
                .getResultList();
        List<UUID> ids = matches.stream().limit(48).map(row -> UUID.fromString(row[0].toString())).toList();
        Map<UUID, PhysicalStore> indexed = stores.findAllById(ids).stream()
                .collect(Collectors.toMap(PhysicalStore::getId, Function.identity()));
        return new StorePage(views(ids.stream().filter(indexed::containsKey).map(indexed::get).toList()), matches.size() > 48);
    }

    private Map<UUID, StoreCardSummary> summaries(List<PhysicalStore> stores) {
        List<String> ids = stores.stream().map(store -> store.getId().toString()).toList();
        @SuppressWarnings("unchecked")
        List<Object[]> rows = entities.createNativeQuery("""
                WITH ranked AS (
                    SELECT s.id AS store_id, w.id AS piece_id, w.aura_metamorphose_status,
                           CASE s.country WHEN 'BR' THEN 'BRL' WHEN 'US' THEN 'USD' ELSE NULL END AS store_currency,
                           AVG(CASE WHEN w.price > 0 AND w.price_currency =
                              CASE s.country WHEN 'BR' THEN 'BRL' WHEN 'US' THEN 'USD' ELSE NULL END
                              THEN w.price END) OVER (PARTITION BY s.id) AS average_price,
                           ROW_NUMBER() OVER (PARTITION BY s.id
                               ORDER BY (w.aura_metamorphose_status = 'SPECIAL') DESC,
                               CASE WHEN w.price_currency = CASE s.country WHEN 'BR' THEN 'BRL' WHEN 'US' THEN 'USD' END
                                    THEN w.price END DESC, w.id) AS position
                    """ + ACTIVE_STORE_ITEMS + """
                      AND s.id IN (:stores)
                )
                SELECT store_id, piece_id, average_price, store_currency, aura_metamorphose_status FROM ranked WHERE position <= 3 ORDER BY store_id, position
                """).setParameter("stores", ids).getResultList();

        List<UUID> pieceIds = rows.stream().map(row -> UUID.fromString(row[1].toString())).distinct().toList();
        Map<UUID, WardrobeItem> byId = pieces.findAllById(pieceIds).stream()
                .collect(Collectors.toMap(WardrobeItem::getId, Function.identity()));
        Map<UUID, StoreCardSummary> result = new HashMap<>();
        for (Object[] row : rows) {
            var storeId = UUID.fromString(row[0].toString());
            var summary = result.computeIfAbsent(storeId, key -> new StoreCardSummary((BigDecimal) row[2], (String) row[3], new ArrayList<>()));
            var piece = byId.get(UUID.fromString(row[1].toString()));
            if (piece != null && "SPECIAL".equals(row[4])) summary.highlights().add(MarketplacePieceView.from(piece));
        }
        return result;
    }
}
