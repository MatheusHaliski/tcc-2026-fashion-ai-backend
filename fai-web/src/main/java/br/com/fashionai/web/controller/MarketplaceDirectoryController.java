package br.com.fashionai.web.controller;

import br.com.fashionai.application.marketplace.GalleryStoreFilter;
import br.com.fashionai.application.marketplace.MarketplaceDirectoryService;
import br.com.fashionai.application.marketplace.MarketplaceMapView;
import br.com.fashionai.application.marketplace.MarketplacePiecePage;
import br.com.fashionai.application.marketplace.MapStoreHighlight;
import br.com.fashionai.application.marketplace.PhysicalStoreView;
import br.com.fashionai.application.marketplace.StorePage;
import br.com.fashionai.application.security.CurrentUser;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/marketplace")
public class MarketplaceDirectoryController {
    private final MarketplaceDirectoryService directory;

    public MarketplaceDirectoryController(MarketplaceDirectoryService directory) {
        this.directory = directory;
    }

    @GetMapping("/maps")
    public List<MarketplaceMapView> maps() {
        return directory.maps();
    }

    @GetMapping("/stores")
    public StorePage stores(@RequestParam(required = false) String name,
                            @RequestParam(required = false) String brand,
                            @RequestParam(required = false) String region,
                            @RequestParam(required = false) String map,
                            @RequestParam(required = false) String brandProfile,
                            @RequestParam(defaultValue = "false") boolean featuredOnly,
                            @RequestParam(defaultValue = "0") int page) {
        return featuredOnly && (brandProfile == null || brandProfile.isBlank())
                ? directory.showcase(name, brand, region, map, page)
                : directory.stores(name, brand, region, map, brandProfile, page);
    }

    @GetMapping("/stores/{id}")
    public PhysicalStoreView store(@PathVariable UUID id) {
        return directory.store(id);
    }

    @GetMapping("/maps/{slug}/stores")
    public StorePage gallery(@PathVariable String slug, @RequestParam(required = false) BigDecimal minPrice,
                             @RequestParam(required = false) BigDecimal maxPrice, @RequestParam(required = false) String currency,
                             @RequestParam(defaultValue = "false") boolean exclusive, @RequestParam(defaultValue = "0") int page) {
        return directory.gallery(slug, new GalleryStoreFilter(minPrice, maxPrice, currency, exclusive), page);
    }

    @GetMapping("/maps/{slug}/highlights")
    public List<MapStoreHighlight> highlights(@PathVariable String slug, @RequestParam(required = false) List<UUID> stores) {
        return directory.highlights(slug, stores);
    }

    @GetMapping("/pieces")
    public MarketplacePiecePage pieces(CurrentUser viewer, @RequestParam(required = false) String brandProfile,
                                       @RequestParam(required = false) UUID store,
                                       @RequestParam(required = false) String region,
                                       @RequestParam(required = false) String status,
                                       @RequestParam(required = false) String expiry,
                                       @RequestParam(required = false) String name,
                                       @RequestParam(required = false) String brand,
                                       @RequestParam(required = false) String map,
                                       @RequestParam(defaultValue = "false") boolean retail,
                                       @RequestParam(defaultValue = "0") int page) {
        return directory.pieces(viewer, brandProfile, store, region, status, expiry, name, brand, map, retail, page);
    }
}
