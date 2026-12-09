import { useState } from "react";
import { Link, useParams } from "../lib/navigation";
import { ExternalLink, Search } from "lucide-react";
import { useApi } from "../hooks/useApi";
import { getYear } from "../services/api/betterGovApi";
import { coaLinks } from "../services/api/coaApi";
import {
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  FilterSelect,
  LoadingSkeleton,
  OpinionBadge,
  SourceReference,
  StatCard,
  inputCls,
  tdCls,
  tdNumCls,
  thCls,
  thNumCls,
} from "../components/ui";
import { fmtNum, fmtPct, fmtPhpShort, titleCaseType } from "../lib/format";
import { cn } from "../lib/cn";

export default function ReportDetail() {
  const { year = "2025" } = useParams();
  const y = Number(year);
  const [type, setType] = useState("");
  const [region, setRegion] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [showBrgy, setShowBrgy] = useState(false);

  const state = useApi(
    (s) =>
      getYear(
        y,
        {
          type: type || undefined,
          region: region || undefined,
          q: q || undefined,
          limit: 25,
          offset: (page - 1) * 25,
        },
        s,
      ),
    [y, type, region, q, page],
  );
  const d = state.data;
  const s = d?.summary;

  return (
    <div className="fade-up">
      <nav className="mb-4 text-xs text-slate-400">
        <Link to="/reports" className="hover:text-brand">
          Audit Reports
        </Link>
        <span className="mx-1.5">/</span>
        <span className="font-semibold text-slate-600">CY {y}</span>
      </nav>

      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand">
            Fiscal Year Report Set
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-navy sm:text-3xl">
            CY {y} LGU Financial Reports
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-500">
            Nationwide snapshot from COA Annual Financial Report volumes (normalised by
            BetterGov.ph). Accounting standard:{" "}
            <span className="font-semibold text-navy">{s?.std ?? "—"}</span>.
          </p>
        </div>
        <a
          href={coaLinks.annualAuditReports}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-navy-900"
        >
          Open original at COA <ExternalLink className="h-3.5 w-3.5 opacity-70" />
        </a>
      </div>

      {state.loading && !d && <LoadingSkeleton rows={8} />}
      {state.error && !d && <ErrorState message={state.error} onRetry={state.reload} />}

      {s && (
        <>
          <div className="mb-5 grid grid-cols-2 gap-4 xl:grid-cols-4">
            <StatCard
              label="LGUs submitted FS"
              value={`${fmtNum(s.all?.submittedCount)} / ${fmtNum(s.all?.lguCount)}`}
              sub="Share of LGUs with financial statements this year"
            />
            <StatCard
              label="Total assets"
              value={fmtPhpShort(s.all?.assets)}
              sub={fmtPhpShort(s.all?.assets)}
              accent="#1d4ed8"
            />
            <StatCard
              label="Total revenue"
              value={fmtPhpShort(s.all?.revenue)}
              sub={fmtPhpShort(s.all?.revenue)}
              accent="#15803d"
            />
            <StatCard
              label="Total surplus"
              value={fmtPhpShort(s.all?.surplus)}
              sub={fmtPhpShort(s.all?.surplus)}
              accent="#d97706"
            />
          </div>

          <Card className="mb-5">
            <CardHeader
              title="Breakdown by LGU tier"
              sub="Submitted vs total LGUs, assets and revenue"
            />
            <div className="scroll-thin overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="px-5 py-3 font-bold">Tier</th>
                    <th className="px-5 py-3 font-bold">Submitted / Total</th>
                    <th className="px-5 py-3 font-bold">Assets</th>
                    <th className="px-5 py-3 font-bold">Revenue</th>
                    <th className="px-5 py-3 font-bold">Surplus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {(
                    [
                      ["Province", s.province],
                      ["City", s.city],
                      ["Municipality", s.municipality],
                      ["All LGUs", s.all],
                    ] as const
                  ).map(([label, r]) => (
                    <tr key={label} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-semibold text-navy">{label}</td>
                      <td className="tnum px-5 py-3 text-slate-600">
                        {fmtNum(r?.submittedCount)} / {fmtNum(r?.lguCount)}
                      </td>
                      <td className="tnum px-5 py-3 text-slate-600">{fmtPhpShort(r?.assets)}</td>
                      <td className="tnum px-5 py-3 text-slate-600">{fmtPhpShort(r?.revenue)}</td>
                      <td className="tnum px-5 py-3 text-slate-600">{fmtPhpShort(r?.surplus)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card>
            <CardHeader
              title={`LGUs in CY ${y}`}
              sub="Filter the published rows for this year — full roster via BetterGov API"
              right={
                <SourceReference
                  label="BetterGov /years"
                  href="https://audits.bettergov.ph/docs"
                  meta={`CY ${y}`}
                />
              }
            />
            <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-3">
              <label className="block">
                <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Search
                </span>
                <span className="relative block">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={q}
                    onChange={(e) => {
                      setQ(e.target.value.trim());
                      setPage(1);
                    }}
                    placeholder="Name or province"
                    className={cn(inputCls, "w-full pl-9")}
                  />
                </span>
              </label>
              <FilterSelect
                label="Type"
                value={type}
                onChange={(v) => {
                  setType(v);
                  setPage(1);
                }}
                options={[
                  { value: "", label: "All types" },
                  { value: "province", label: "Province" },
                  { value: "city", label: "City" },
                  { value: "municipality", label: "Municipality" },
                ]}
              />
              <FilterSelect
                label="Region"
                value={region}
                onChange={(v) => {
                  setRegion(v);
                  setPage(1);
                }}
                options={[
                  { value: "", label: "All regions" },
                  ...[
                    "NCR",
                    "CAR",
                    "R01",
                    "R02",
                    "R03",
                    "R04A",
                    "R04B",
                    "R05",
                    "R06",
                    "R07",
                    "R08",
                    "NIR",
                    "R09",
                    "R10",
                    "R11",
                    "R12",
                    "R13",
                    "BARMM",
                  ].map((r) => ({ value: r, label: r })),
                ]}
              />
            </div>

            {state.loading && (
              <div className="p-4">
                <LoadingSkeleton rows={4} />
              </div>
            )}
            {d && d.lgus.length === 0 && (
              <div className="p-5">
                <EmptyState
                  title="No rows match"
                  message="No LGUs match these filters for this year in the API response."
                />
              </div>
            )}
            {d && d.lgus.length > 0 && (
              <div className="scroll-thin overflow-x-auto">
                <table className="w-full min-w-[860px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400">
                      <th className="px-5 py-3 font-bold">LGU</th>
                      <th className="px-5 py-3 font-bold">Type · Region</th>
                      <th className="px-5 py-3 font-bold">Assets</th>
                      <th className="px-5 py-3 font-bold">Revenue</th>
                      <th className="px-5 py-3 font-bold">Opinion</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {d.lgus.map((l) => (
                      <tr key={l.slug} className="hover:bg-slate-50">
                        <td className="px-5 py-3">
                          <Link
                            to={`/agencies/${l.slug}`}
                            className="font-semibold text-navy hover:text-brand"
                          >
                            {l.name}
                            {l.province ? (
                              <span className="font-normal text-slate-400"> · {l.province}</span>
                            ) : null}
                          </Link>
                        </td>
                        <td className="px-5 py-3 text-slate-500">
                          {titleCaseType(l.type)} · {l.region}
                        </td>
                        <td className="tnum px-5 py-3 text-slate-600">
                          {fmtPhpShort(l.latest_assets_php)}
                        </td>
                        <td className="tnum px-5 py-3 text-slate-600">
                          {fmtPhpShort(l.latest_revenue_php)}
                        </td>
                        <td className="px-5 py-3">
                          <OpinionBadge opinion={l.latest_opinion} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
              <p className="text-xs text-slate-400">Page {page} (25 rows per page)</p>
              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  disabled={(d?.lgus.length ?? 0) < 25}
                  onClick={() => setPage(page + 1)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </Card>

          {showBrgy ? (
            <BarangaysSection year={y} region={region} q={q} />
          ) : (
            <Card className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display text-[15px] font-bold text-navy">
                    Barangay aggregates
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Per-parent-LGU rollups of barangay financial statements for CY {y} (barangays
                    with submitted FS).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBrgy(true)}
                  className="rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white"
                >
                  Load barangay data
                </button>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

function BarangaysSection({ year, region, q }: { year: number; region: string; q: string }) {
  const [bPage, setBPage] = useState(1);
  const state = useApi(
    (s) =>
      getYear(
        year,
        {
          region: region || undefined,
          q: q || undefined,
          include_barangays: true,
          limit: 25,
          offset: (bPage - 1) * 25,
        },
        s,
      ),
    [year, region, q, bPage],
  );
  const rows = state.data?.barangays ?? [];

  return (
    <Card className="overflow-hidden">
      <CardHeader
        title={`Barangay aggregates — CY ${year}`}
        sub="Parent-LGU rollups · Barangay FS coverage from CY 2010 in this dataset"
        right={
          <SourceReference
            label="BetterGov /years?include_barangays=true"
            href="https://audits.bettergov.ph/docs"
          />
        }
      />
      {state.loading && (
        <div className="p-4">
          <LoadingSkeleton rows={4} />
        </div>
      )}
      {state.error && !state.loading && (
        <div className="p-5">
          <ErrorState message={state.error} onRetry={state.reload} />
        </div>
      )}
      {!state.loading && !state.error && rows.length === 0 && (
        <div className="p-5">
          <EmptyState
            title="No barangay rows returned"
            message={
              year < 2010
                ? "Barangay aggregates in this dataset start CY 2010."
                : "No barangay aggregates match these filters for this year."
            }
          />
        </div>
      )}
      {rows.length > 0 && (
        <>
          <div className="scroll-thin overflow-x-auto">
            <table className="data-table w-full min-w-[940px] border-collapse text-left">
              <thead>
                <tr>
                  <th className={thCls}>Parent LGU</th>
                  <th className={thCls}>Region</th>
                  <th className={thNumCls}>Barangays with FS</th>
                  <th className={thNumCls}>Submission rate</th>
                  <th className={thNumCls}>Assets</th>
                  <th className={thNumCls}>Revenue</th>
                  <th className={thNumCls}>Expenses</th>
                  <th className={thNumCls}>Surplus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((b) => (
                  <tr key={b.parent_slug}>
                    <td className={cn(tdCls, "font-bold text-navy")}>
                      <Link to={`/agencies/${b.parent_slug}`} className="hover:text-brand">
                        {b.lgu_name}
                      </Link>
                      {b.province ? (
                        <span className="font-medium text-slate-400"> · {b.province}</span>
                      ) : null}
                    </td>
                    <td className={tdCls}>{b.region ?? "—"}</td>
                    <td className={tdNumCls}>
                      {fmtNum(b.barangays_with_fs)} / {fmtNum(b.total_barangays)}
                    </td>
                    <td className={tdNumCls}>{fmtPct(b.submission_rate_pct)}</td>
                    <td className={cn(tdNumCls, "font-bold text-navy")}>
                      {fmtPhpShort(b.assets_php)}
                    </td>
                    <td className={tdNumCls}>{fmtPhpShort(b.revenue_php)}</td>
                    <td className={tdNumCls}>{fmtPhpShort(b.expenses_php)}</td>
                    <td className={tdNumCls}>{fmtPhpShort(b.surplus_php)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
            <p className="text-xs text-slate-400">
              Barangay page {bPage} (25 parent LGUs per page)
            </p>
            <div className="flex gap-2">
              <button
                disabled={bPage <= 1}
                onClick={() => setBPage(bPage - 1)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={rows.length < 25}
                onClick={() => setBPage(bPage + 1)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
