package br.com.fashionai.application.view;

import br.com.fashionai.domain.model.PieceCommerceAttributes;
import br.com.fashionai.domain.model.WardrobeItem;

import java.time.Instant;
import java.util.UUID;

public record PieceCommerceView(Instant expiresAt, UUID negotiationId, Instant negotiationStartedAt,
                                 long tryOnCount, long viewCount, Long salesCount, String negotiationPartnerUsername,
                                 Instant listingArchivedAt, PieceNegotiationKind negotiationKind) {
    public static PieceCommerceView from(PieceCommerceAttributes piece) {
        var item = piece instanceof WardrobeItem wardrobeItem ? wardrobeItem : null;
        var partner = item == null ? null : item.getNegotiationPartner();
        var kind = partner == null || item.getUser() == null ? null
                : PieceNegotiationKind.between(item.getUser().getProfileType(), partner.getProfileType());
        return new PieceCommerceView(piece.getExpiresAt(), piece.getNegotiationId(),
                piece.getNegotiationStartedAt(), piece.getTryOnCount(), piece.getViewCount(), piece.getSalesCount(),
                partner == null ? null : partner.getUsername(), item == null ? null : item.getListingArchivedAt(), kind);
    }
}
