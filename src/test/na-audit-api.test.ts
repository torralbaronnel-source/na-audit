import { afterEach, describe, expect, it, vi } from "vitest";
import { buildQuery, clearApiCache, fetchJson } from "@/features/na-audit/services/api/apiClient";
import {
  API_BASE,
  compareLgus,
  getLgu,
  listLgus,
} from "@/features/na-audit/services/api/betterGovApi";

afterEach(() => {
  clearApiCache();
  vi.unstubAllGlobals();
});
describe("Imported public data behavior", () => {
  it("does not request a directory response as an empty agency dossier", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    await expect(getLgu("")).rejects.toThrow("Pick an agency");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("keeps the original BetterGov API and directory filters", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ meta: { total: 1 }, data: [{ slug: "province-cebu" }] })),
      );
    vi.stubGlobal("fetch", fetch);
    const result = await listLgus({ q: "Cebu", type: "province", offset: 25 });
    expect(API_BASE).toBe("https://audits.bettergov.ph/api/v1");
    expect(fetch.mock.calls[0]?.[0]).toBe(
      `${API_BASE}/lgus?limit=25&q=Cebu&type=province&offset=25`,
    );
    expect(result.total).toBe(1);
    expect(result.items[0]?.slug).toBe("province-cebu");
  });
  it("preserves the comparison URL and reference year", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ meta: {}, data: { summaries: [], series_by_year: [] } })),
      );
    vi.stubGlobal("fetch", fetch);
    await compareLgus(["city-quezon-city", "city-makati"], "assets", 2025);
    expect(fetch.mock.calls[0]?.[0]).toBe(
      `${API_BASE}/compare?slugs=city-quezon-city%2Ccity-makati&metric=assets&year=2025`,
    );
  });
  it("caches public responses only in memory", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response('{"data":42}'));
    vi.stubGlobal("fetch", fetch);
    await fetchJson(`${API_BASE}/overview`);
    expect(await fetchJson(`${API_BASE}/overview`)).toEqual({ data: 42 });
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it("omits absent filters without dropping zero values", () => {
    expect(buildQuery({ q: "", type: undefined, region: null, offset: 0 })).toBe("?offset=0");
  });
});
