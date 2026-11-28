import type { ReactNode } from "react";
import Link from "next/link";
import { useState } from "react";
import { mediaUrl } from "@/lib/api/client";
import { useI18n } from "@/lib/i18n/i18n";
import type { MarketplaceMap } from "@/lib/marketplace/types";
import type { MarketplacePiece } from "@/lib/marketplace/marketplace-piece";
import type { PhysicalStore } from "@/lib/marketplace/physical-store";
import { StoreCard } from "./store-card";
import { StorePieces } from "./store-pieces";
import styles from "./marketplace.module.css";

export function ShoppingMap({ map, stores, linkToProfile = false }: { map: MarketplaceMap; stores: PhysicalStore[]; linkToProfile?: boolean }) {
  const { t } = useI18n();
  const [zoom, setZoom] = useState(1);
  const [selectedId, setSelectedId] = useState("");
  const selected = stores.find((store) => store.id === selectedId);
  const pins = map.imageUrl ? stores.filter((store) => store.mapX != null && store.mapY != null) : stores;
  const unplaced = map.imageUrl ? stores.filter((store) => store.mapX == null || store.mapY == null) : [];
  const highlightsFor = (store: PhysicalStore) => (store.highlights ?? []).slice(0, zoom >= 2 ? 3 : 1);

  return (
    <section className={styles.directory}>
      <div className={styles.pagination}>
        <button className="btn btn-sm" type="button" disabled={zoom <= 1} onClick={() => setZoom(zoom - 0.5)}>{t("marketplace.zoom_out")}</button>
        <button className="btn btn-sm" type="button" disabled={zoom >= 3} onClick={() => setZoom(zoom + 0.5)}>{t("marketplace.zoom_in")}</button>
      </div>
      {!map.imageUrl && <p className="type-body-sm text-muted">{t("marketplace.map_schematic")}</p>}
      <div className={styles.mapViewport} tabIndex={0} aria-label={map.name}>
        <figure className={styles.map} data-kind={map.kind} style={{ width: `${zoom * 100}%` }}>
          {map.imageUrl ? <img src={mediaUrl(map.imageUrl)} alt={map.name} /> :
            <div className={styles.schematic} aria-label={t("marketplace.map_schematic")}>
              {stores.map((store) => (
                <StoreMapLink key={store.id} store={store} className={styles.schematicStore}
                  openProfile={linkToProfile} pressed={selectedId === store.id} select={setSelectedId}>
                  <StoreMapPreview pieces={highlightsFor(store)} />
                </StoreMapLink>
              ))}
            </div>}
          {map.imageUrl && pins.map((store) => (
            <StoreMapLink className={styles.pin} key={store.id} store={store}
              style={{ left: `clamp(2.5rem, ${store.mapX! * 100}%, calc(100% - 2.5rem))`, top: `${store.mapY! * 100}%` }}
              openProfile={linkToProfile} pressed={selectedId === store.id} select={setSelectedId}>
              <StoreMapPreview pieces={highlightsFor(store)} />
            </StoreMapLink>
          ))}
        </figure>
      </div>
      {unplaced.length > 0 && <details>
        <summary>{t("marketplace.unplaced_stores")}</summary>
        <ul>{unplaced.map((store) => <li key={store.id}><Link href={`/flair/lojas/${store.id}`}>{store.name}</Link></li>)}</ul>
      </details>}
      {selected && (
        <section className={styles.directory} aria-label={selected.name}>
          <StoreCard store={selected} />
          <StorePieces storeId={selected.id} key={selected.id} />
        </section>
      )}
    </section>
  );
}

function StoreMapLink({ store, className, style, openProfile, pressed, select, children }: {
  store: PhysicalStore;
  className: string;
  style?: { left: string; top: string };
  openProfile: boolean;
  pressed: boolean;
  select: (id: string) => void;
  children: ReactNode;
}) {
  const contents = <><span>{store.name}</span>{children}</>;
  return openProfile ? (
    <Link className={className} style={style} href={`/flair/lojas/${store.id}`} aria-label={store.name}>{contents}</Link>
  ) : (
    <button className={className} style={style} type="button" aria-pressed={pressed} aria-label={store.name}
      onClick={() => select(store.id)}>{contents}</button>
  );
}

function StoreMapPreview({ pieces }: { pieces: MarketplacePiece[] }) {
  if (!pieces.length) return null;
  return (
    <span className={styles.pinPreviews}>
      {pieces.map((piece) => (
        <span className={styles.pinPreview} key={piece.id}>
          {piece.imageUrl && <img src={mediaUrl(piece.imageUrl)} alt="" />}
          <span>{piece.name}</span>
        </span>
      ))}
    </span>
  );
}
