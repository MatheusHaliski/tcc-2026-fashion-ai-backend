package br.com.fashionai.application.view;

import br.com.fashionai.domain.model.enums.ProfileType;

public enum PieceNegotiationKind {
    BRAND_TO_BRAND,
    USER_AND_BRAND;

    static PieceNegotiationKind between(ProfileType owner, ProfileType partner) {
        if (owner == ProfileType.MARCA && partner == ProfileType.MARCA) {
            return BRAND_TO_BRAND;
        }
        if ((owner == ProfileType.PESSOAL && partner == ProfileType.MARCA)
                || (owner == ProfileType.MARCA && partner == ProfileType.PESSOAL)) {
            return USER_AND_BRAND;
        }
        return null;
    }
}
