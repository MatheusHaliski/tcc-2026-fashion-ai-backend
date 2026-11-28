import { useI18n } from "@/lib/i18n/i18n";
import styles from "./store-location-map.module.css";

export function StoreLocationMap({ name, address }: { name: string; address: string }) {
  const { t } = useI18n();
  const query = encodeURIComponent(address);
  return (
    <section className={styles.location} aria-labelledby="store-location-heading">
      <h2 className="type-h3" id="store-location-heading">{t("marketplace.store_location")}</h2>
      <iframe title={t("marketplace.location_map", { name })} src={`https://maps.google.com/maps?q=${query}&output=embed`}
        loading="lazy" referrerPolicy="no-referrer" />
      <a className="btn btn-sm" href={`https://www.google.com/maps/search/?api=1&query=${query}`}
        target="_blank" rel="noopener noreferrer">{t("marketplace.directions")}</a>
    </section>
  );
}
