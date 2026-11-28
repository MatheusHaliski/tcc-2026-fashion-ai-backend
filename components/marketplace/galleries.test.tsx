// @vitest-environment jsdom
import { cleanup, fireEvent, mockApi, renderApp, screen } from "@/test-utils/render";
import { afterEach, expect, it } from "vitest";
import type { PhysicalStore } from "@/lib/marketplace/physical-store";
import { StoreCard } from "./store-card";
import { MarketplaceGalleries } from "./marketplace-galleries";

const store: PhysicalStore = {
  id: "loja", brand: "Marca FAI", name: "Loja Central", address: "Rua da Moda, 42",
  city: "São Paulo", region: "SP", country: "BR", brandProfileSlug: null, brandLogoUrl: null,
  mapSlug: "shopping", imageUrl: null, sourceUrl: "https://example.test", floor: null,
  mapX: .44, mapY: .5, openingHours: "Segunda a sábado, 10h–22h", averagePrice: 120,
  averagePriceCurrency: "BRL", brandCategory: "Casual",
  highlights: [{ id: "p1", name: "Jaqueta exclusiva", imageUrl: null, expiresAt: null, forSale: true, price: 120, status: "SPECIAL" }],
};

afterEach(cleanup);

it("exibe as informações disponíveis e leva ao catálogo da unidade", () => {
  renderApp(<StoreCard store={store} />);
  expect(screen.getByText(store.openingHours!)).toBeTruthy();
  expect(screen.getByText(/R\$\s*120,00/)).toBeTruthy();
  expect(screen.getByText("Casual")).toBeTruthy();
  expect(screen.getByText(/Rua da Moda, 42/)).toBeTruthy();
  expect(screen.getByRole("link", { name: store.name }).getAttribute("href")).toBe("/flair/lojas/loja");
  expect(screen.getByRole("link", { name: "Jaqueta exclusiva" }).getAttribute("href")).toBe("/pieces/p1");
});

it("abre a unidade pelo ponto na planta e filtra o tipo da galeria", async () => {
  const shop = { slug: "shopping", name: "Shopping Central", kind: "SHOPPING", city: "São Paulo", region: "SP", imageUrl: "/media/floor.png" };
  const outlet = { ...shop, slug: "outlet", name: "Outlet Central", kind: "OUTLET", imageUrl: null };
  mockApi({
    "GET /api/marketplace/maps": [shop, outlet],
    "GET /api/marketplace/maps/shopping/stores?page=0": { stores: [store], hasNext: false },
    "GET /api/marketplace/maps/outlet/stores?page=0": { stores: [], hasNext: false },
  });
  renderApp(<MarketplaceGalleries />);
  expect((await screen.findByRole("link", { name: store.name })).getAttribute("href")).toBe("/flair/lojas/loja");
  expect(await screen.findByText("Jaqueta exclusiva")).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Tipo de local"), { target: { value: "OUTLET" } });
  expect(await screen.findByRole("heading", { name: "Outlet Central" })).toBeTruthy();
});

it("envia preço com moeda, filtra exclusivas e encontra regiões sem acentos", async () => {
  const { calls } = mockApi({
    "GET /api/marketplace/maps": [{ slug: "shopping", name: "Shopping Central", kind: "SHOPPING", city: "São Paulo", region: "SP" }],
    "GET /api/marketplace/maps/shopping/stores": {
      stores: [{
        ...store,
        highlights: [
          { ...store.highlights![0], priceCurrency: "BRL" },
          { ...store.highlights![0], id: "importada", name: "Importada em dólar", priceCurrency: "USD" },
        ],
      }],
      hasNext: false,
    },
  });
  renderApp(<MarketplaceGalleries />);
  await screen.findByText("Jaqueta exclusiva");
  fireEvent.change(screen.getByLabelText("Região ou cidade"), { target: { value: "sao paulo" } });
  fireEvent.click(screen.getByLabelText("Somente lojas com peças exclusivas · Aura Metamorfose"));
  fireEvent.change(screen.getByLabelText("Preço mínimo"), { target: { value: "100" } });
  expect(await screen.findByText("Jaqueta exclusiva")).toBeTruthy();
  expect(screen.queryByText("Importada em dólar")).toBeNull();
  expect(calls.some((call) => call.path.includes("exclusive=true&minPrice=100&currency=BRL"))).toBe(true);
  fireEvent.change(screen.getByLabelText("Preço máximo"), { target: { value: "50" } });
  expect(screen.getByRole("alert").textContent).toContain("intervalo");
});
