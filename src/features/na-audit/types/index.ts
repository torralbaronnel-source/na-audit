/* Na-Audit domain types — shaped from the BetterGov.ph COA LGU Financial
   Statements API (https://audits.bettergov.ph/docs). Fields the API does not
   publish are intentionally absent; they are never synthesised. */

export type LguType = "province" | "city" | "municipality";

export interface LguSummary {
  slug: string;
  type: LguType;
  name: string;
  province: string | null;
  region: string;
  psgc_code?: string | undefined;
  income_class: string | null;
  city_class?: string | null | undefined;
  island_group?: string | undefined;
  population_ref: number | null;
  latest_year: number;
  latest_assets_php: number | null;
  latest_liabilities_php?: number | null | undefined;
  latest_equity_php?: number | null | undefined;
  latest_revenue_php: number | null;
  latest_expenses_php?: number | null | undefined;
  latest_surplus_php?: number | null | undefined;
  assets_per_capita_php?: number | null | undefined;
  revenue_per_capita_php?: number | null | undefined;
  latest_opinion: string | null;
  latest_findings_count: number | null;
  years_reported: number | null;
  assets_cagr_pct?: number | null | undefined;
  url?: string | undefined;
}

export interface AuditFindingRaw {
  cat: string;
  text: string;
  amt: number | null;
  pg: number | null;
}

export interface AuditOpinionYear {
  fy: number;
  opinion: string;
  rawOpinion?: string | undefined;
  sourceFile?: string | undefined;
  sourcePage?: number | null | undefined;
  findings: AuditFindingRaw[];
}

/** Normalised finding used across Findings / Recommendations / Timeline. */
export interface AuditFinding {
  /** Stable client-side reference: slug + fy + index inside that year's opinion. */
  id: string;
  slug: string;
  agencyName: string;
  fy: number;
  category: string;
  text: string;
  amount: number | null;
  page: number | null;
  sourceFile: string | null;
  opinion: string;
}

/** Recommendation tracking state. The BetterGov API publishes opinions and
 *  itemised findings (CY 2017–2025) but NOT recommendation implementation
 *  status — so Na-Audit never assigns one without documentation. */
export type ImplementationStatus =
  | "Reported Implemented"
  | "Partially Implemented"
  | "Validated Implemented"
  | "Not Implemented"
  | "For Verification"
  | "Not Available in API";
export type EvidenceStatus =
  "COA-Validated" | "Agency-Reported" | "Source Document Only" | "Not Available";

export interface LguProfile {
  slug: string;
  type: LguType;
  name: string;
  province?: string | undefined;
  region: string;
  psgc?: string | undefined;
  incomeClass?: string | null | undefined;
  cityClass?: string | null | undefined;
  islandGroup?: string | undefined;
  pop2024?: number | null | undefined;
  assets_cagr_pct?: number | undefined;
}

export interface TimelineYear {
  fy: number;
  std?: string | undefined;
  submitted?: number | undefined;
  assets?: number | null | undefined;
  liabilities?: number | null | undefined;
  equity?: number | null | undefined;
  revenue?: number | null | undefined;
  expenses?: number | null | undefined;
  surplus?: number | null | undefined;
  cashEnd?: number | null | undefined;
  sourceFile?: string | undefined;
  sourcePage?: number | null | undefined;
}

export interface ReconstructedStatement {
  fiscal_year: number;
  accounting_standard?: string | undefined;
  reported_unit?: string | undefined;
  has_submitted_fs?: boolean | undefined;
  statement_of_financial_position?: {
    assets_php?: number | null | undefined;
    liabilities_php?: number | null | undefined;
    equity_php?: number | null | undefined;
    assets_yoy_pct?: number | null | undefined;
    equity_yoy_pct?: number | null | undefined;
    line_items_2002_2007?: Record<string, number | null> | null | undefined;
  };
  statement_of_financial_performance?: {
    revenue_php?: number | null | undefined;
    expenses_php?: number | null | undefined;
    surplus_deficit_php?: number | null | undefined;
    revenue_yoy_pct?: number | null | undefined;
    surplus_yoy_pct?: number | null | undefined;
    line_items_2002_2007?: Record<string, number | null> | null | undefined;
  };
  statement_of_cash_flows?: {
    cash_beginning_php?: number | null | undefined;
    net_cash_flow_php?: number | null | undefined;
    cash_ending_php?: number | null | undefined;
    line_items_2003_2007?: Record<string, number | null> | null | undefined;
  };
  audit_opinion?: {
    fy: number;
    opinion: string;
    rawOpinion?: string | undefined;
    sourceFile?: string | undefined;
    sourcePage?: number | null | undefined;
    findings?: AuditFindingRaw[];
  };
  equation_checks?: Record<string, number | null>;
}

export interface LguDossier {
  profile: LguProfile;
  reconstructed_statement?: ReconstructedStatement;
  per_capita_metrics?: {
    reference_population?: number | null | undefined;
    assets_per_capita_php?: number | null | undefined;
    revenue_per_capita_php?: number | null | undefined;
    expenses_per_capita_php?: number | null | undefined;
    debt_to_assets_pct?: number | null | undefined;
    peer_benchmark_group?: string | undefined;
    peer_benchmark?: {
      count?: number | undefined;
      medianAssetsPc?: number | undefined;
      medianRevPc?: number | undefined;
      medianDebtRatio?: number;
    };
  };
  timeline_financials?: TimelineYear[];
  audit_opinions?: AuditOpinionYear[];
  audit_findings_summary?: {
    total_findings?: number | undefined;
    years_with_findings?: number[] | undefined;
    latest_year_with_findings?: number | null | undefined;
  };
  barangay_aggregates?: BarangayAggregate[];
}

/** Per-LGU barangay aggregates by fiscal year (dossier). */
export interface BarangayAggregate {
  fy: number;
  totalBrgys?: number | null;
  withFs?: number | null;
  subRate?: number | null;
  assets?: number | null;
  liabilities?: number | null;
  equity?: number | null;
  revenue?: number | null;
  expenses?: number | null;
  surplus?: number | null;
}

/** Barangay rollup row from GET /years/{year}?include_barangays=true. */
export interface BarangayYearRow {
  parent_slug: string;
  lgu_name: string;
  province?: string | null;
  region?: string;
  total_barangays?: number | null;
  barangays_with_fs?: number | null;
  submission_rate_pct?: number | null;
  assets_php?: number | null;
  revenue_php?: number | null;
  expenses_php?: number | null;
  surplus_php?: number | null;
}

/** Regional yearly series row (GET /regions/{code}). */
export interface RegionYearlyRow {
  year: number;
  lguCount?: number;
  assets?: number;
  liabilities?: number;
  equity?: number;
  revenue?: number;
  expenses?: number;
  surplus?: number;
}

/** Live discovery index from GET /api/v1. */
export interface DiscoveryIndex {
  meta?: Record<string, string>;
  endpoints?: string[] | Record<string, string>;
}

export interface DossierEnvelope {
  meta: {
    slug: string;
    url?: string | undefined;
    inspected_year?: number | undefined;
    years_available?: number[] | undefined;
    source_file?: string | undefined;
    source_page?: number | null | undefined;
    disclaimer?: string | undefined;
  };
  data: LguDossier;
}

export interface TierRollup {
  lguCount?: number | undefined;
  submittedCount?: number | undefined;
  assets?: number | undefined;
  liabilities?: number | undefined;
  equity?: number | undefined;
  revenue?: number | undefined;
  expenses?: number | undefined;
  surplus?: number | undefined;
  cashEnd?: number | undefined;
}

export interface YearSummary {
  year: number;
  std?: string | undefined;
  all?: TierRollup;
  province?: TierRollup;
  city?: TierRollup;
  municipality?: TierRollup;
  barangay?: TierRollup & {
    parentCount?: number | undefined;
    totalBrgys?: number | undefined;
    withFs?: number;
  };
}

export interface FindingsSummary {
  totalFindings: number;
  yearsCovered: number[];
  lguCountWithFindings: number;
  byCategory: { category: string; count: number }[];
  byYear: { year: number; count: number }[];
}

export interface PeerBenchmark {
  count?: number;
  medianAssetsPc?: number;
  medianRevPc?: number;
  medianDebtRatio?: number;
}

export interface OverviewData {
  years?: number[] | undefined;
  latestYear?: number | undefined;
  entityCount?: number | undefined;
  nationalByYear?: YearSummary[];
  regionsMeta?: RegionMeta[];
  opinionsByYear?: OpinionYearRow[];
  findingsSummary?: FindingsSummary;
  peerBenchmarks?: Record<string, PeerBenchmark>;
  highlights?: {
    topProvinces?: HighlightLgu[];
    topCities?: HighlightLgu[];
    topMunicipalities?: HighlightLgu[];
    topPerCapita?: (HighlightLgu & {
      assetsPerCapita?: number | undefined;
      revenuePerCapita?: number;
    })[];
  };
}

export interface HighlightLgu {
  slug: string;
  name: string;
  province?: string | undefined;
  region?: string | undefined;
  type?: string | undefined;
  incomeClass?: string | undefined;
  pop?: number | undefined;
  assets?: number | undefined;
  revenue?: number | undefined;
  equity?: number | undefined;
  opinion?: string | undefined;
}

export interface OpinionYearRow {
  year: number;
  total: number;
  Unmodified?: number | undefined;
  Qualified?: number | undefined;
  Adverse?: number | undefined;
  Disclaimer?: number | undefined;
  "Not Audited"?: number;
}

export interface RegionMeta {
  code: string;
  name: string;
  shortName?: string | undefined;
  islandGroup?: string | undefined;
  latestLguCount?: number | undefined;
  latestAssets?: number | undefined;
  latestRevenue?: number | undefined;
  latestEquity?: number | undefined;
  unmodifiedRate2025?: number | undefined;
}

export interface CompareData {
  summaries: (LguSummary & {
    snapshot_year?: number | undefined;
    assets_php?: number | null | undefined;
    revenue_php?: number | null | undefined;
    expenses_php?: number | null | undefined;
    surplus_php?: number | null | undefined;
    assets_per_capita_php?: number | null | undefined;
    revenue_per_capita_php?: number | null | undefined;
    assets_cagr_pct?: number | null | undefined;
    latest_opinion?: string | null | undefined;
  })[];
  series_by_year: Record<string, number | string>[];
}

export interface SourcesData {
  years_covered?: number[] | undefined;
  entity_count?: number | undefined;
  r2_origin?: string | undefined;
  accounting_eras?: {
    era: string;
    standard: string;
    source: string;
    unit: string;
    notes: string;
  }[];
  psgc_enrichment?: Record<string, string>;
  r2_archives?: {
    sqlite_database?: string | undefined;
    csv_exports?: string[] | undefined;
    manifests?: string[];
  };
}
