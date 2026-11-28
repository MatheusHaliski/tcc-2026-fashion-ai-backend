"use client";

import { useState } from "react";
import { api } from "@/lib/api/client";
import { useApi } from "@/lib/hooks/use-api";
import { useI18n } from "@/lib/i18n/i18n";
import type { PhysicalStore } from "@/lib/marketplace/physical-store";
import { EMPTY_GALLERY_PRICES, type GalleryPriceFilters } from "@/lib/marketplace/gallery-filters";
import { GalleryPieceFilters } from "./gallery-piece-filters";
import type { MarketplaceMap } from "@/lib/marketplace/types";
import { ShoppingMap } from "./shopping-map";
import styles from "./marketplace.module.css";

export function MarketplaceGalleries() {
  const { t } = useI18n();
  const [kind, setKind] = useState("");
  const [region, setRegion] = useState("");
  const [filters, setFilters] = useState(EMPTY_GALLERY_PRICES);
  const [selected, setSelected] = useState("");
  const maps = useApi<MarketplaceMap[]>((signal) => api.get("/api/marketplace/maps", { signal }), []);
  const normalize = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();
  const entries = (maps.data ?? []).filter((map) => map.kind !== "SHOPPING_STREET" && (!kind || kind === map.kind)
    && normalize(`${map.city} ${map.region} ${map.country ?? ""}`).includes(normalize(region)));
  const active = entries.find((map) => map.slug === selected) ?? entries[0];

  const priceInvalid = (filters.minPrice !== "" && Number(filters.minPrice) < 0)
    || (filters.maxPrice !== "" && Number(filters.maxPrice) < 0)
    || (filters.minPrice !== "" && filters.maxPrice !== "" && Number(filters.minPrice) > Number(filters.maxPrice));
  if (maps.loading) return <p role="status">{t("marketplace.loading")}</p>;
  if (maps.error) return <button className="btn" onClick={maps.reload}>{t("marketplace.reload")}</button>;
  return (
    <section className={styles.directory} aria-label={t("marketplace.galleries")}>
      <div className={`${styles.filters} ${styles.galleryFilters}`}>
        <label>
          {t("marketplace.gallery_type")}
          <select className="input" value={kind} onChange={(event) => { setKind(event.target.value); setSelected(""); }}>
            <option value="">{t("marketplace.all_maps")}</option>
            <option value="SHOPPING">{t("marketplace.kind_SHOPPING")}</option>
            <option value="OUTLET">{t("marketplace.kind_OUTLET")}</option>
          </select>
        </label>
        <label>
          {t("marketplace.filter_region")}
          <input className="input" type="search" value={region} onChange={(event) => setRegion(event.target.value)} />
        </label>
        {active && <label>
          {t("marketplace.filter_map")}
          <select className="input" value={active.slug} onChange={(event) => setSelected(event.target.value)}>
            {entries.map((map) => <option key={map.slug} value={map.slug}>{map.name} · {map.city}, {map.region}</option>)}
          </select>
        </label>}
      </div>
      <GalleryPieceFilters filters={filters} onChange={setFilters} />
      {priceInvalid ? <p role="alert">{t("marketplace.gallery_price_invalid")}</p> : active
        ? <GalleryMap key={`${active.slug}:${JSON.stringify(filters)}`} map={active} filters={filters} />
        : <p>{t("marketplace.no_galleries")}</p>}
    </section>
  );
}

function GalleryMap({ map, filters }: { map: MarketplaceMap; filters: GalleryPriceFilters }) {
  const { t } = useI18n();
  const [page, setPage] = useState(0);
  const params = new URLSearchParams({ page: String(page) });
  if (filters.exclusive) params.set("exclusive", "true");
  if (filters.minPrice !== "") params.set("minPrice", filters.minPrice);
  if (filters.maxPrice !== "") params.set("maxPrice", filters.maxPrice);
  const priced = filters.minPrice !== "" || filters.maxPrice !== "";
  if (priced) params.set("currency", filters.currency);
  const endpoint = `/api/marketplace/maps/${encodeURIComponent(map.slug)}/stores?${params}`;
  const stores = useApi<{ stores: PhysicalStore[]; hasNext: boolean }>(
    (signal) => api.get(endpoint, { signal }), [endpoint],
  );
  if (stores.loading) return <p role="status">{t("marketplace.loading")}</p>;
  if (stores.error) return <button className="btn" onClick={stores.reload}>{t("marketplace.reload")}</button>;
  const locations = (stores.data?.stores ?? []).map((store) => ({
    ...store,
    highlights: (store.highlights ?? []).filter((piece) => !priced || (
      piece.price != null && piece.priceCurrency === filters.currency
      && (filters.minPrice === "" || piece.price >= Number(filters.minPrice))
      && (filters.maxPrice === "" || piece.price <= Number(filters.maxPrice))
    )),
  }));
  return (
    <section className={styles.directory}>
      <header>
        <h2 className="type-h2">{map.name}</h2>
        <p className="type-body-sm text-muted">{t(`marketplace.kind_${map.kind}`)} · {map.city}, {map.region}</p>
      </header>
      {locations.length > 0
        ? <ShoppingMap key={page} map={map} stores={locations} linkToProfile />
        : <p>{t("marketplace.empty_stores")}</p>}
      {(page > 0 || stores.data?.hasNext) && (
        <nav className={styles.pagination} aria-label={t("marketplace.physical_stores")}>
          <button className="btn btn-sm" disabled={page === 0} onClick={() => setPage(page - 1)}>{t("marketplace.previous")}</button>
          <button className="btn btn-sm" disabled={!stores.data?.hasNext} onClick={() => setPage(page + 1)}>{t("marketplace.next")}</button>
        </nav>
      )}
    </section>
  );
}
