package br.com.fashionai.application.marketplace;

import br.com.fashionai.application.common.ApiException;

import java.math.BigDecimal;
import java.util.Set;

public record GalleryStoreFilter(BigDecimal minPrice, BigDecimal maxPrice, String currency, boolean exclusive) {
    private static final Set<String> CURRENCIES = Set.of("BRL", "USD");

    public GalleryStoreFilter {
        boolean invalidRange = minPrice != null && minPrice.signum() < 0
                || maxPrice != null && maxPrice.signum() < 0
                || minPrice != null && maxPrice != null && minPrice.compareTo(maxPrice) > 0;
        if (invalidRange || ((minPrice != null || maxPrice != null) && (currency == null || !CURRENCIES.contains(currency)))) {
            throw ApiException.badRequest("GALLERY_PRICE_INVALID", "Informe a moeda e um intervalo válido de preços.");
        }
    }

    boolean active() {
        return exclusive || minPrice != null || maxPrice != null;
    }
}
