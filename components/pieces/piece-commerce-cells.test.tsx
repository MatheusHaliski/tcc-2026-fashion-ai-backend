// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import { cleanup, renderApp, screen } from "@/test-utils/render";
import type { PieceCommerce } from "@/lib/marketplace/piece-commerce";
import { usePieceCommerceCells } from "./piece-commerce-cells";

function Deal({ commerce }: { commerce: Partial<PieceCommerce> }) {
  const cells = usePieceCommerceCells({ commerce: { tryOnCount: 0, viewCount: 0, ...commerce } });
  return <div>{cells.deal}</div>;
}

afterEach(cleanup);

it.each([
  ["BRAND_TO_BRAND", "Entre marcas"],
  ["USER_AND_BRAND", "Usuário e marca"],
] as const)("exibe %s junto ao perfil da contraparte", (negotiationKind, label) => {
  renderApp(<Deal commerce={{ negotiationKind, negotiationPartnerUsername: "parceiro" }} />);
  expect(screen.getByText(label)).toBeTruthy();
  expect(screen.getByRole("link", { name: "@parceiro" }).getAttribute("href")).toBe("/u/parceiro");
});

it("apresenta a oferta direta sem atribuir uma parceria", () => {
  renderApp(<Deal commerce={{ negotiationStartedAt: "2026-11-28T15:00:00Z" }} />);
  expect(screen.getByText("Oferta da marca")).toBeTruthy();
  expect(screen.queryByRole("link")).toBeNull();
});
