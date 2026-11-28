export interface MarketplacePiece {
  id: string;
  name: string;
  imageUrl: string | null;
  expiresAt: string | null;
  forSale: boolean;
  priceCurrency?: string | null;
  price: number | null;
  status: "STANDARD" | "SPECIAL";
}
