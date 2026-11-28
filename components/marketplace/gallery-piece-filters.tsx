import { useI18n } from "@/lib/i18n/i18n";
import type { GalleryPriceFilters } from "@/lib/marketplace/gallery-filters";
import styles from "./marketplace.module.css";

export function GalleryPieceFilters({ filters, onChange }: {
  filters: GalleryPriceFilters;
  onChange: (filters: GalleryPriceFilters) => void;
}) {
  const { t } = useI18n();
  return (
    <div className={`${styles.filters} ${styles.galleryFilters}`}>
      <label>
        {t("marketplace.gallery_currency")}
        <select className="input" value={filters.currency} onChange={(event) => {
          const currency = event.target.value === "USD" ? "USD" : "BRL";
          onChange({ ...filters, currency });
        }}>
          <option value="BRL">BRL</option>
          <option value="USD">USD</option>
        </select>
      </label>
      {(["minPrice", "maxPrice"] as const).map((key) => (
        <label key={key}>
          {t(key === "minPrice" ? "marketplace.gallery_price_from" : "marketplace.gallery_price_to")}
          <input className="input" type="number" min="0" step="0.01" value={filters[key]}
            onChange={(event) => onChange({ ...filters, [key]: event.target.value })} />
        </label>
      ))}
      <label>
        {t("marketplace.gallery_exclusive")}
        <input type="checkbox" checked={filters.exclusive} onChange={(event) => onChange({ ...filters, exclusive: event.target.checked })} />
      </label>
    </div>
  );
}
