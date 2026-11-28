import { afterEach, describe, expect, it, vi } from "vitest";
import { notFound } from "next/navigation";

// as telas de laboratório são pesadas (WebGL, MediaPipe): aqui só importa a porta de entrada de cada página
vi.mock("@/components/lab/moulds-lab", () => ({ default: function MouldsLab() { return null; } }));

import MouldsPage from "./moulds/page";

const PAGES = [
  ["moulds", MouldsPage, "MouldsLab"],
] as const;

afterEach(() => { vi.unstubAllEnvs(); vi.mocked(notFound).mockClear(); });

describe("páginas de laboratório (só em desenvolvimento)", () => {
  it.each(PAGES)("/lab/%s em desenvolvimento mostra o laboratório", (_n, Page, name) => {
    vi.stubEnv("NODE_ENV", "development");
    const el = Page() as { type: { name: string } };
    expect(el.type.name).toBe(name);
    expect(notFound).not.toHaveBeenCalled();
  });

  it.each(PAGES)("/lab/%s em produção dá 404, a não ser com AVATAR_LAB=true", (_n, Page) => {
    vi.stubEnv("NODE_ENV", "production"); vi.stubEnv("AVATAR_LAB", "");
    Page();
    expect(notFound).toHaveBeenCalledTimes(1);
    vi.stubEnv("AVATAR_LAB", "true");
    Page();
    expect(notFound).toHaveBeenCalledTimes(1);
  });
});
