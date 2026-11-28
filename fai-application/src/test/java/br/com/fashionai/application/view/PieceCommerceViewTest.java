package br.com.fashionai.application.view;

import br.com.fashionai.domain.model.CatalogProduct;
import br.com.fashionai.domain.model.User;
import br.com.fashionai.domain.model.WardrobeItem;
import br.com.fashionai.domain.model.enums.ProfileType;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class PieceCommerceViewTest {
    @Test
    void classifiesTheNegotiationFromTheOwnerAndPartnerProfiles() {
        assertThat(view(ProfileType.MARCA, ProfileType.MARCA).negotiationKind())
                .isEqualTo(PieceNegotiationKind.BRAND_TO_BRAND);
        assertThat(view(ProfileType.PESSOAL, ProfileType.MARCA).negotiationKind())
                .isEqualTo(PieceNegotiationKind.USER_AND_BRAND);
        assertThat(view(ProfileType.MARCA, ProfileType.PESSOAL).negotiationKind())
                .isEqualTo(PieceNegotiationKind.USER_AND_BRAND);
        assertThat(view(ProfileType.MARCA, ProfileType.PESSOAL).negotiationPartnerUsername()).isEqualTo("parceiro");
    }

    @Test
    void doesNotAssignANegotiationKindToAnOfferWithoutAPartner() {
        assertThat(PieceCommerceView.from(new WardrobeItem()).negotiationKind()).isNull();
        assertThat(PieceCommerceView.from(new CatalogProduct()).negotiationKind()).isNull();
    }

    private static PieceCommerceView view(ProfileType ownerProfile, ProfileType partnerProfile) {
        User owner = new User();
        owner.setProfileType(ownerProfile);
        User partner = new User();
        partner.setProfileType(partnerProfile);
        partner.setUsername("parceiro");

        WardrobeItem item = new WardrobeItem();
        item.setUser(owner);
        item.setNegotiationId(UUID.randomUUID());
        item.setNegotiationPartner(partner);
        return PieceCommerceView.from(item);
    }
}
