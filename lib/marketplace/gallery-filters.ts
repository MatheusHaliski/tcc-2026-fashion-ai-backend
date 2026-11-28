export interface GalleryPriceFilters {
  currency: "BRL" | "USD";
  minPrice: string;
  maxPrice: string;
  exclusive: boolean;
}

export const EMPTY_GALLERY_PRICES: GalleryPriceFilters = {
  currency: "BRL", minPrice: "", maxPrice: "", exclusive: false,
};
