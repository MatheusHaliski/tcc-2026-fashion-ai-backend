import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { label } from "@/lib/api/taxonomy";
import { mediaUrl } from "@/lib/api/client";
import { useI18n } from "@/lib/i18n/i18n";
import type { PhysicalStore } from "@/lib/marketplace/physical-store";
import { StoreFeaturedPieces } from "./store-featured-pieces";
import styles from "./store-card.module.css";

export function StoreCard({ store }: { store: PhysicalStore }) {
  const { t, fmtMoney } = useI18n();
  const shop = `/flair/lojas/${store.id}`;
  const category = store.brandCategory ? label(store.brandCategory) : null;
  return (
    <article className={styles.card}>
      <header className={styles.header}>
        {store.imageUrl && <img className={styles.cover} src={mediaUrl(store.imageUrl)} alt="" loading="lazy" />}
        <div className={styles.identity}>
          <BrandLogo name={store.brand} src={store.brandLogoUrl ?? undefined} size={42} />
          <div>
            <p className={styles.brand}>{store.brand}</p>
            <h3><Link href={shop}>{store.name}</Link></h3>
          </div>
        </div>
      </header>
      <div className={styles.content}>
        <dl className={styles.facts}>
          <div>
            <dt>{t("marketplace.store_location")}</dt>
            <dd>{store.address}<br />{store.city}, {store.region}{store.floor && <> · {t("marketplace.floor", { floor: store.floor })}</>}</dd>
          </div>
          <div><dt>{t("marketplace.store_hours")}</dt><dd>{store.openingHours || t("marketplace.store_unknown")}</dd></div>
          <div><dt>{t("marketplace.store_avg_price")}</dt><dd>{store.averagePrice == null || !store.averagePriceCurrency ? t("marketplace.store_unknown") : fmtMoney(store.averagePrice, store.averagePriceCurrency)}</dd></div>
          <div><dt>{t("marketplace.store_brand_category")}</dt><dd>{category || t("marketplace.store_unknown")}</dd></div>
        </dl>
        <StoreFeaturedPieces pieces={store.highlights ?? []} />
        <Link className="btn btn-sm" href={shop}>{t("marketplace.explore_store")}</Link>
      </div>
    </article>
  );
}
