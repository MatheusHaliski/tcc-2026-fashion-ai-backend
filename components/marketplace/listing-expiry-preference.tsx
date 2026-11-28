"use client";

import { useState } from "react";
import { Switch, useToast } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useI18n } from "@/lib/i18n/i18n";

export function ListingExpiryPreference({ id, initial }: { id: string; initial: boolean }) {
  const { t } = useI18n();
  const toast = useToast();
  const [archive, setArchive] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function change(next: boolean) {
    if (busy) return;
    setBusy(true);
    try {
      await api.put(`/api/me/marketplace/pieces/${id}/expiry`, { archive: next });
      setArchive(next);
    } catch (error) {
      toast.fromError(error);
    } finally {
      setBusy(false);
    }
  }

  return <Switch checked={archive} disabled={busy} onChange={(next) => void change(next)} label={t("marketplace.archive_expired_listing")} />;
}
