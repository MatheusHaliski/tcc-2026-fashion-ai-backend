package br.com.fashionai.application.marketplace;

import br.com.fashionai.application.catalog.CatalogService;
import br.com.fashionai.application.common.ApiException;
import br.com.fashionai.application.security.CurrentUser;
import br.com.fashionai.domain.model.WardrobeItem;
import br.com.fashionai.domain.model.enums.ApprovalStatus;
import br.com.fashionai.domain.repository.BrandProfileRepository;
import br.com.fashionai.domain.repository.CatalogProductRepository;
import br.com.fashionai.domain.repository.MarketplaceMapRepository;
import br.com.fashionai.domain.repository.PhysicalStoreRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class MarketplaceDirectoryService {
    private final MarketplaceMapRepository maps;
    private final PhysicalStoreRepository stores;
    private final BrandProfileRepository profiles;
    private final StoreCardEnrichment storeCards;
    private final CatalogProductRepository products;
    private final CatalogService catalog;

    public MarketplaceDirectoryService(MarketplaceMapRepository maps, PhysicalStoreRepository stores,
                                       BrandProfileRepository profiles, StoreCardEnrichment storeCards,
                                       CatalogProductRepository products, CatalogService catalog) {
        this.maps = maps;
        this.stores = stores;
        this.profiles = profiles;
        this.storeCards = storeCards;
        this.products = products;
        this.catalog = catalog;
    }

    public List<MarketplaceMapView> maps() {
        return maps.findAllByOrderByNameAsc().stream().map(MarketplaceMapView::from).toList();
    }

    public StorePage stores(String name, String brand, String region, String map, String brandProfile, int page) {
        var result = stores.search(text(name), text(brand), text(region), text(map),
                profileId(brandProfile), PageRequest.of(Math.max(0, page), 48));
        return new StorePage(storeCards.views(result.getContent()), result.hasNext());
    }

    public StorePage showcase(String name, String brand, String region, String map, int page) {
        return storeCards.filtered(text(name), text(brand), text(region), text(map), new GalleryStoreFilter(null, null, null, true), page);
    }

    public StorePage gallery(String map, GalleryStoreFilter filter, int page) {
        return filter.active() ? storeCards.filtered("", "", "", text(map), filter, page) : stores("", "", "", map, null, page);
    }

    public StorePage myStores(CurrentUser viewer, String name, int page) {
        if (viewer == null) throw ApiException.unauthorized("Entre para consultar suas lojas.");
        var profile = profiles.findByOwnerId(viewer.id()).filter(p -> p.getApprovalStatus() == ApprovalStatus.APROVADO)
                .orElseThrow(() -> ApiException.forbidden("A marca precisa ser verificada."));
        var result = stores.search(text(name), "", "", "", profile.getId(), PageRequest.of(Math.max(0, page), 48));
        return new StorePage(result.stream().map(PhysicalStoreView::from).toList(), result.hasNext());
    }

    public PhysicalStoreView store(UUID id) {
        var store = stores.detail(id).orElseThrow(() -> ApiException.notFound("Loja física"));
        return storeCards.views(List.of(store)).getFirst();
    }

    public MarketplacePiecePage pieces(CurrentUser viewer, String brandProfile, UUID store, String region, String status, String expiry,
                                       String name, String brand, String map, boolean retail, int page) {
        UUID profile = profileId(brandProfile);
        if (profile == null && store == null && !retail) {
            throw ApiException.badRequest("MARKETPLACE_FILTER_REQUIRED", "Informe uma marca ou loja física.");
        }
        var pagination = PageRequest.of(Math.max(0, page), 24);
        if (!retail && ("EXPIRED".equals(expiry) || "ARCHIVED".equals(expiry))) {
            boolean owner = viewer != null && profile != null
                    && profiles.findByOwnerId(viewer.id()).filter(p -> p.getId().equals(profile)).isPresent();
            if (!owner) return new MarketplacePiecePage(List.of(), false, List.of());
            var history = stores.expired(viewer.id(), "ARCHIVED".equals(expiry), store, text(region), text(status),
                    text(name), Instant.now(), pagination);
            return new MarketplacePiecePage(history.stream().map(MarketplacePieceView::from).toList(), history.hasNext(), List.of());
        }
        var result = stores.pieces(store, profile, text(region), text(status), text(name), text(brand), text(map),
                Instant.now(), pagination);
        var pieceIds = result.stream().map(WardrobeItem::getId).toList();
        var cards = pieceIds.isEmpty() ? List.<java.util.Map<String, Object>>of()
                : catalog.cards(products.findByManagedPiece_IdIn(pieceIds));
        return new MarketplacePiecePage(result.stream().map(MarketplacePieceView::from).toList(), result.hasNext(), cards);
    }

    public List<MapStoreHighlight> highlights(String map, List<UUID> storeIds) {
        if (storeIds == null || storeIds.isEmpty()) return List.of();
        var pins = stores.findByMap_SlugAndIdIn(text(map), storeIds.stream().distinct().limit(48).toList());
        return storeCards.views(pins).stream().flatMap(store -> store.highlights().stream()
                .map(piece -> new MapStoreHighlight(store.id(), piece))).toList();
    }

    private UUID profileId(String slug) {
        return text(slug).isEmpty() ? null : profiles.findBySlug(slug.strip())
                .filter(p -> p.getApprovalStatus() == ApprovalStatus.APROVADO)
                .orElseThrow(() -> ApiException.notFound("Marca")).getId();
    }

    private static String text(String value) {
        String clean = value == null ? "" : value.strip();
        return clean.substring(0, Math.min(160, clean.length()));
    }
}
