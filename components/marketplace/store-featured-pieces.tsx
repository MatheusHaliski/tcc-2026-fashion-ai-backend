import Link from "next/link";
import { mediaUrl } from "@/lib/api/client";
import { useI18n } from "@/lib/i18n/i18n";
import type { MarketplacePiece } from "@/lib/marketplace/marketplace-piece";
import styles from "./store-card.module.css";

export function StoreFeaturedPieces({ pieces }: { pieces: MarketplacePiece[] }) {
  const { t } = useI18n();
  return (
    <section className={styles.showcase} aria-label={t("marketplace.store_highlights")}>
      <p className={styles.featuredLabel}>{t("marketplace.store_highlights")}</p>
      {pieces.length === 0 ? <p>{t("marketplace.store_no_highlights")}</p> : (
        <ul>
          {pieces.map((piece) => (
            <li key={piece.id}>
              <Link href={`/pieces/${piece.id}`}>
                {piece.imageUrl && <img src={mediaUrl(piece.imageUrl)} alt="" loading="lazy" />}
                <span>{piece.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
