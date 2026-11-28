import Link from "next/link";
import { useI18n } from "@/lib/i18n/i18n";
import type { PhysicalStore } from "@/lib/marketplace/physical-store";
import { StoreFeaturedPieces } from "./store-featured-pieces";
import styles from "./marketplace.module.css";

export function StoreShowcase({ store }: { store: PhysicalStore }) {
  const { t } = useI18n();
  return (
    <article className={styles.store}>
      <div className={styles.storeBody}>
        <header>
          <p className={styles.meta}>{store.brand} · {store.city}, {store.region}</p>
          <h3><Link href={`/flair/lojas/${store.id}`}>{store.name}</Link></h3>
        </header>
        <StoreFeaturedPieces pieces={store.highlights ?? []} />
        <Link className="btn btn-sm" href={`/flair/lojas/${store.id}`}>{t("marketplace.explore_store")}</Link>
      </div>
    </article>
  );
}
