package br.com.fashionai.application.marketplace;

import java.math.BigDecimal;
import java.util.List;

record StoreCardSummary(BigDecimal averagePrice, String averagePriceCurrency, List<MarketplacePieceView> highlights) {
    static final StoreCardSummary EMPTY = new StoreCardSummary(null, null, List.of());
}
