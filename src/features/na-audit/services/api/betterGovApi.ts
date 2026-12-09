/* BetterGov.ph COA LGU Financial Statements API — documented endpoints only.
   Base: https://audits.bettergov.ph/api/v1  (CORS-open, no key required)
   Docs: https://audits.bettergov.ph/docs · OpenAPI: /api/v1/openapi.json */

import { buildQuery, fetchJson } from "./apiClient";
import type {
  BarangayYearRow,
  CompareData,
  DiscoveryIndex,
  DossierEnvelope,
  FindingsSummary,
  LguSummary,
  OpinionYearRow,
  OverviewData,
  RegionMeta,
  RegionYearlyRow,
  SourcesData,
  YearSummary,
} from "../../types";

export const API_BASE = "https://audits.bettergov.ph/api/v1";

interface Envelope<T> {
  meta: Record<string, unknown>;
  data: T;
}

export interface LguListParams {
  q?: string | undefined;
  type?: string | undefined;
  region?: string | undefined;
  province?: string | undefined;
  income_class?: string | undefined;
  opinion?: string | undefined;
  sort?: string | undefined;
  order?: string | undefined;
  limit?: number | undefined;
  offset?: number | undefined;
  signal?: AbortSignal | undefined;
}

export async function getOverview(signal?: AbortSignal): Promise<OverviewData> {
  const r = await fetchJson<Envelope<OverviewData>>(`${API_BASE}/overview`, signal);
  return r.data;
}

export async function listLgus(
  p: LguListParams = {},
): Promise<{ items: LguSummary[]; total: number; meta: Record<string, unknown> }> {
  const { signal, ...rest } = p;
  const r = await fetchJson<Envelope<LguSummary[]>>(
    `${API_BASE}/lgus${buildQuery({ limit: 25, ...rest })}`,
    signal,
  );
  return { items: r.data, total: Number(r.meta["total"] ?? r.data.length), meta: r.meta };
}

export async function getLgu(
  slug: string,
  year?: number | undefined,
  signal?: AbortSignal,
): Promise<DossierEnvelope> {
  if (!slug) throw new Error("Pick an agency to load its dossier.");
  return fetchJson<DossierEnvelope>(
    `${API_BASE}/lgus/${encodeURIComponent(slug)}${buildQuery({ year })}`,
    signal,
  );
}

export async function compareLgus(
  slugs: string[],
  metric: string,
  year?: number | undefined,
  signal?: AbortSignal | undefined,
): Promise<CompareData> {
  const r = await fetchJson<Envelope<CompareData>>(
    `${API_BASE}/compare${buildQuery({ slugs: slugs.join(","), metric, year })}`,
    signal,
  );
  return r.data;
}

export async function listYears(signal?: AbortSignal): Promise<YearSummary[]> {
  const r = await fetchJson<Envelope<YearSummary[]>>(`${API_BASE}/years`, signal);
  return r.data;
}

export async function getYear(
  year: number,
  params: {
    type?: string | undefined;
    region?: string | undefined;
    q?: string | undefined;
    limit?: number | undefined;
    offset?: number | undefined;
    include_barangays?: boolean | undefined;
  } = {},
  signal?: AbortSignal | undefined,
): Promise<{
  summary: YearSummary;
  lgus: LguSummary[];
  barangays?: BarangayYearRow[];
  totalLgus?: number;
}> {
  const r = await fetchJson<
    Envelope<{ summary: YearSummary; lgus: LguSummary[]; barangays?: BarangayYearRow[] }>
  >(`${API_BASE}/years/${year}${buildQuery({ limit: 50, ...params })}`, signal);
  return r.data;
}

export async function getOpinions(
  params: {
    opinion?: string | undefined;
    type?: string | undefined;
    region?: string | undefined;
    q?: string | undefined;
    limit?: number | undefined;
    offset?: number;
  } = {},
  signal?: AbortSignal | undefined,
): Promise<{
  opinionsByYear: OpinionYearRow[];
  findingsSummary?: FindingsSummary & { by_category?: { category: string; count: number }[] };
  lgus: LguSummary[];
  totalMatching: number;
}> {
  const r = await fetchJson<
    Envelope<{
      opinions_by_year: OpinionYearRow[];
      findings_summary?: FindingsSummary;
      lgus: LguSummary[];
    }>
  >(`${API_BASE}/opinions${buildQuery({ limit: 25, ...params })}`, signal);
  const fs = r.data.findings_summary as
    (FindingsSummary & { by_category?: { category: string; count: number }[] }) | undefined;
  if (fs?.by_category && !fs.byCategory) fs.byCategory = fs.by_category;
  return {
    opinionsByYear: r.data.opinions_by_year ?? [],
    ...(fs ? { findingsSummary: fs } : {}),
    lgus: r.data.lgus ?? [],
    totalMatching: Number(r.meta["total_matching"] ?? r.data.lgus?.length ?? 0),
  };
}

export async function listRegions(
  signal?: AbortSignal | undefined,
): Promise<{ regions: RegionMeta[] }> {
  const r = await fetchJson<Envelope<{ regions: RegionMeta[] }>>(`${API_BASE}/regions`, signal);
  return r.data;
}

export async function getRegion(
  code: string,
  params: { type?: string | undefined; limit?: number | undefined; offset?: number } = {},
  signal?: AbortSignal | undefined,
): Promise<{
  region: RegionMeta;
  yearlyTotals: RegionYearlyRow[];
  yearlyByTier: Record<string, RegionYearlyRow[]>;
  lgus: LguSummary[];
  totalMatching: number;
}> {
  const r = await fetchJson<
    Envelope<{
      region: RegionMeta;
      yearly_totals: RegionYearlyRow[];
      yearly_by_tier?: Record<string, RegionYearlyRow[]>;
      lgus: LguSummary[];
    }>
  >(
    `${API_BASE}/regions/${encodeURIComponent(code)}${buildQuery({ limit: 100, ...params })}`,
    signal,
  );
  return {
    region: r.data.region,
    yearlyTotals: r.data.yearly_totals ?? [],
    yearlyByTier: r.data.yearly_by_tier ?? {},
    lgus: r.data.lgus ?? [],
    totalMatching: Number(r.meta["total_lgus_matching"] ?? r.data.lgus?.length ?? 0),
  };
}

/** Live discovery index (GET /api/v1): service meta + endpoint list. */
export async function getDiscovery(signal?: AbortSignal | undefined): Promise<DiscoveryIndex> {
  return fetchJson<DiscoveryIndex>(`${API_BASE}`, signal);
}

export async function getSources(signal?: AbortSignal): Promise<SourcesData> {
  const r = await fetchJson<Envelope<SourcesData>>(`${API_BASE}/sources`, signal);
  return r.data;
}

/** Lightweight liveness probe for the API status indicator (no cache). */
export async function pingApi(signal?: AbortSignal): Promise<boolean> {
  try {
    const r = await fetchJson<Envelope<unknown>>(`${API_BASE}/overview`, signal, { cache: false });
    return Boolean(r?.data);
  } catch {
    return false;
  }
}
