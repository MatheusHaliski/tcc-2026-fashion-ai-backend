package br.com.fashionai.application.marketplace;

import java.util.List;
import java.util.Map;

public record MarketplacePiecePage(List<MarketplacePieceView> pieces, boolean hasNext, List<Map<String, Object>> catalogCards) {}
