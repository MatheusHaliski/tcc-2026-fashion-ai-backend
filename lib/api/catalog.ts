import type { PieceCommerce } from "@/lib/marketplace/piece-commerce";
import type {FashionCard,AuraContextMetadata} from "@/lib/fashion-card/types";
import { api, ApiError } from "@/lib/api/client";
import type { PieceView } from "@/lib/api/types";
import type { FashionCard as LegacyFashionCard } from "@/lib/fashion-card";

/** RF47 · Tipos e chamadas do catálogo global (produto ≠ peça pessoal). */
export interface CatalogBrandRef { id: string; name: string; slug: string; logoUrl?: string | null }
export interface CatalogVariant { id: string; key: string; color?: string | null; colorName?: string | null; code?: string | null; sku?: string | null }
export interface ImageProvenance { sourceType: string; sourceDomain: string; productUrl: string; imageUrl: string; retrievedAt: string; lastVerifiedAt: string; usage: string }
/** Características únicas da peça (estampa, logo, lados, cor da peça × da estampa) — lidas do texto ou gravadas no produto. */
export interface DesignTraits { pattern?: string | null; logoPlacement?: string | null; logoSize?: string | null; sides?: string[]; baseColors?: string[]; printColors?: string[]; anyColors?: string[]; source?: "LOCAL" | "AI" | "CATALOG" }
/** Uma característica pedida e se o produto a tem ("por que esta?"). */
export interface MatchReason { facet: "pattern" | "placement" | "size" | "sides" | "baseColor" | "printColor" | "color"; value: string; ok: boolean }
export interface MatchScore { total: number; brandMatch: number; categoryMatch: number; subcategoryMatch: number; textSimilarity: number; colorMatch: number; visualSimilarity?: number | null; designMatch?: number | null; reasons?: MatchReason[] }
/** Retângulo normalizado (0–1) na foto original; pode passar das bordas (smartPadding). */
export interface NormRect { x: number; y: number; w: number; h: number }
/**
 * Foto canônica escolhida pelo pipeline de imagens do catálogo. SEMANTIC_CROP: URL original da marca com o recorte 4:5
 * aplicado na exibição (nada é copiado — RN47.03). PROCESSED: master processado no storage (fonte com permissão).
 */
/** Total frame: foto original + caixa da peça nela (V1, só foto de produto) ou a peça já recortada sem pessoa em 900×1200 (V2, `processed`). */
export interface CatalogWholeFrame { url: string; box: NormRect; background?: string | null; width?: number | null; height?: number | null; truncated?: string[] | null; alpha?: boolean; processed?: boolean; rendered?: boolean; version?: string; aiGenerated?: boolean; backUrl?: string | null }
export interface CatalogPreviewCache { version: string; status: string; persisted: boolean; sourceUrl?: string; sourceSha256?: string; contextHash?: string; wholeStatus?: string }
export interface CatalogPhotoSet { version: string; status: "READY" | "DEFAULT" | "RETRY" | "REVIEW" | "INELIGIBLE"; category?: string; subcategory?: string; color?: string | null; sourceUrl?: string; sourceSha256?: string; wholeUrl?: string; fabricUrl?: string; defaultAssetUrl?: string; reason?: string }
export interface CatalogCardImage { variantId?: string | null; url: string; sourceUrl?: string | null; mode: "SEMANTIC_CROP" | "PROCESSED" | "DEFAULT"; photoSet?: CatalogPhotoSet | null; defaultAssetUrl?: string; crop?: NormRect | null; background?: string | null; aspect?: string | null; thumbnailUrl?: string | null; imageId?: string; qualityScore?: number | null; pipelineVersion?: string | null; whole?: CatalogWholeFrame | null; previewCache?: CatalogPreviewCache | null }
export interface CatalogProductImage { variantId?: string | null; id: string; url: string; type: string; primary: boolean; provenance: ImageProvenance; sourceUrl?: string; processedUrl?: string | null; viewType?: string; canonical?: boolean; viewRole?: string | null; qualityScore?: number | null; processingStatus?: string }

export interface CatalogProduct {
  commerce?: PieceCommerce;
  wardrobeItemId?: string;
  status?: "AVAILABLE" | "EXPIRED";
  expiresAt?: string | null;
  price?: number | null;
  priceCurrency?: string | null;
  auraMetamorphoseStatus?: "SPECIAL" | "STANDARD";
  /** Optional viewer-owned projection; never a canonical public user portrait. */
  fashionCard?: FashionCard | LegacyFashionCard | null; auraPresetId?: string | null; auraContext?: AuraContextMetadata | null; imageProcessingStatus?: "READY" | "PENDING" | "ERROR";
  id: string; brand: CatalogBrandRef | null; productName: string; modelName?: string | null; category: string; subcategory: string;
  color?: string | null; colorName?: string | null; colorHex?: string | null; material?: string | null; collection?: string | null; gender?: string | null;
  description?: string | null; design?: DesignTraits | null;
  variation?: string | null; attributes?: Record<string, string[]> | null;
  productCode?: string | null; sku?: string | null; imageUrl?: string | null; imageSource?: ImageProvenance | null; catalogImage?: CatalogCardImage | null;
  source: { type: string; domain: string; productUrl: string; status: string; lastVerifiedAt: string }; ingestionStatus: string; ownersCount: number;
  matchScore?: MatchScore; matchPercent?: number; variants?: CatalogVariant[]; selectedVariant?: CatalogVariant | null;
  images?: CatalogProductImage[]; aliases?: string[];
  /** Etapa 3: modelo 3D de vitrine publicado do produto (/media/…, sem esqueleto: manequim, quarto, visualizador). */
  model3dUrl?: string | null;
}
export interface SearchIntent { brand?: string | null; brandKnown: boolean; category?: string | null; subcategory?: string | null; keywords: string[]; color?: string | null; design?: DesignTraits | null }
export interface SearchResponse { intent: SearchIntent; results: CatalogProduct[]; total: number; enoughInput: boolean; canSearchOfficial?: boolean; message?: string | null }
export interface DiscoverResponse { results: CatalogProduct[]; status: "FOUND" | "NOT_FOUND" | "BRAND_UNKNOWN" | "NO_OFFICIAL_SOURCE"; message?: string; rejected?: number }
export interface SearchParams { code?: string; category?: string; subcategory?: string; brand?: string; q?: string; color?: string; limit?: number }
/** Página do acervo inteiro (GET /api/catalog/products): filtros opcionais; `page` começa em 0; `size` até 96. */
export interface BrowseParams { code?: string; color?: string; gender?: string; category?: string; subcategory?: string; brand?: string; brandId?: string; q?: string; page?: number; size?: number }
export interface BrowseResponse { canSearchOfficial?: boolean; items: CatalogProduct[]; page: number; size: number; total: number; hasMore: boolean; brandKnown?: boolean; brand?: CatalogBrandRef | null }
/** Tamanho do acervo visível: o número mostrado como "acervo completo". */
export interface CatalogSummary { products: number; brands: number; /** peças com pelo menos uma foto utilizável */ withImage?: number; registeredProducts?: number; unbrandedProducts?: number }

const qs = (p: object) => {
  const u = new URLSearchParams();
  Object.entries(p as Record<string, string | number | undefined | null>).forEach(([k, v]) => { if (v !== undefined && v !== "" && v !== null) u.set(k, String(v)); });
  const s = u.toString();
  return s ? `?${s}` : "";
};

export const catalogApi = {
  search: (p: SearchParams, signal?: AbortSignal) => api.get<SearchResponse>(`/api/catalog/search${qs(p)}`, { signal }),
  browse: (p: BrowseParams, signal?: AbortSignal) => api.get<BrowseResponse>(`/api/catalog/products${qs(p)}`, { signal }),
  summary: (signal?: AbortSignal) => api.get<CatalogSummary>("/api/catalog/summary", { signal }),
  suggestions: (p: SearchParams, signal?: AbortSignal) => api.get<{ suggestions: string[] }>(`/api/catalog/suggestions${qs(p)}`, { signal }),
  previewImage: async (id: string, options?: { force?: boolean; variantId?: string; imageId?: string }): Promise<CatalogProduct> => {
    const refresh = qs({ force: options?.force ? "true" : undefined, variantId: options?.variantId, imageId: options?.imageId });
    try { return await api.post<CatalogProduct>(`/api/catalog/products/${id}/preview-image${refresh}`, {}); }
    catch (error) {
      if (!(error instanceof ApiError) || error.status !== 404) throw error;
      // O endpoint de verificação aplica o mesmo pipeline em versões anteriores da API.
      return await api.post<CatalogProduct>(`/api/catalog/products/${id}/verify-image${refresh}`, {});
    }
  },
  verifyImage: (id: string, options?: { variantId?: string; imageId?: string }) => api.post<CatalogProduct>(`/api/catalog/products/${id}/verify-image${qs(options ?? {})}`, {}),
  product: (id: string) => api.get<CatalogProduct>(`/api/catalog/products/${id}`),
  discover: (p: { brand?: string; subcategory?: string; category?: string; query?: string; color?: string }) => api.post<DiscoverResponse>("/api/catalog/discover", p),
  addToWardrobe: (body: Record<string, unknown>) => api.post<PieceView>("/api/pieces/from-catalog", body),
};

/** Duas ou três informações já bastam para procurar (marca, tipo, texto com 2+ letras). */
export function enoughToSearch(p: { brand?: string; subcategory?: string; q?: string }) {
  const n = [(p.brand ?? "").trim().length > 0, (p.subcategory ?? "").length > 0, (p.q ?? "").trim().length >= 2].filter(Boolean).length;
  return n >= 2 || (p.q ?? "").trim().length >= 3;
}
