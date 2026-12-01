"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { PieceView } from "@/lib/api/types";
import { useI18n } from "@/lib/i18n/i18n";

export function usePieceCommerceCells(piece: Pick<PieceView, "expiresAt" | "commerce">): Record<"expiry" | "deal", ReactNode> {
  const { t, fmtDate } = useI18n();
  const expiresAt = piece.commerce?.expiresAt ?? piece.expiresAt;
  const username = piece.commerce?.negotiationPartnerUsername;
  const kind = piece.commerce?.negotiationKind;
  const kindLabel = kind === "BRAND_TO_BRAND" ? t("marketplace.deal_between_brands")
    : kind === "USER_AND_BRAND" ? t("marketplace.deal_user_and_brand") : null;
  return {
    expiry: expiresAt ? fmtDate(expiresAt, { timeZone: "America/Sao_Paulo" }) : null,
    deal: username ? (
      <span className="block">
        <Link className="underline" href={`/u/${encodeURIComponent(username)}`}>@{username}</Link>
        {kindLabel && <span className="block type-caption font-medium">{kindLabel}</span>}
      </span>
    ) :
      piece.commerce?.negotiationStartedAt && !piece.commerce.negotiationId ? t("marketplace.brand_offer") : null,
  };
}
