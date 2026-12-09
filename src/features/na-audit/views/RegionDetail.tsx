import { useState } from "react";
import { Link, useParams } from "../lib/navigation";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApi } from "../hooks/useApi";
import { getRegion } from "../services/api/betterGovApi";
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
  tdCls,
  tdNumCls,
  thCls,
  thNumCls,
} from "../components/ui";
import { ChartShell } from "../components/Layout";
import { fmtAxisB, fmtNum, fmtPct, fmtPhpShort, titleCaseType } from "../lib/format";
import { cn } from "../lib/cn";

const PAGE_SIZE = 25;

export default function RegionDetail() {
  const { code = "" } = useParams();
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);

  const state = useApi(
    (s) =>
      getRegion(
        code,
        { type: type || undefined, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE },
        s,
      ),
    [code, type, page],
  );
  const d = state.data;

  if (state.loading && !d) return <LoadingSkeleton rows={8} />;
  if (state.error && !d) return <ErrorState message={state.error} onRetry={state.reload} />;
  if (!d) return <LoadingSkeleton rows={4} />;

  const r = d.region;
  const chartData = d.yearlyTotals.map((y) => ({
    year: y.year,
    assetsB: (y.assets ?? 0) / 1e9,
    revenueB: (y.revenue ?? 0) / 1e9,
  }));
  const tiers = Object.entries(d.yearlyByTier)
    .map(([tier, rows]) => ({ tier, latest: rows[rows.length - 1] }))
    .filter((t) => t.latest);
  const totalPages = Math.max(1, Math.ceil((d.totalMatching || 0) / PAGE_SIZE));

  return (
    <div className="fade-up">
      <nav className="mb-4 text-xs text-slate-400" aria-label="Breadcrumb">
        <Link to="/regions" className="hover:text-brand">
          Regions
        </Link>
        <span className="mx-1.5">/</span>
        <span className="font-semibold text-slate-600">
          {r.name} ({r.code})
        </span>
      </nav>

      <div className="mb-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand">
          Region {r.code} · {r.islandGroup ?? ""}
        </p>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-navy sm:text-3xl">
          {r.name}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-500">
          24-year LGU financial trend, tier breakdown, and constituent LGU roster from COA Annual
          Financial Reports via BetterGov.
        </p>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-4 xl:grid-cols-5">
        <StatCard
          label="LGUs (latest)"
          value={fmtNum(r.latestLguCount)}
          sub={`${fmtNum(d.totalMatching)} matching current filter`}
        />
        <StatCard
          label="Total assets"
          value={fmtPhpShort(r.latestAssets)}
          sub="Latest fiscal year"
          accent="#1d4ed8"
        />
        <StatCard
          label="Total revenue"
          value={fmtPhpShort(r.latestRevenue)}
          sub="Latest fiscal year"
          accent="#15803d"
        />
        <StatCard
          label="Government equity"
          value={fmtPhpShort(r.latestEquity)}
          sub="Latest fiscal year"
          accent="#7c3aed"
        />
        <StatCard
          label="Unmodified rate CY2025"
          value={fmtPct(r.unmodifiedRate2025)}
          sub="Share of LGUs with Unmodified opinion"
          accent="#d97706"
        />
      </div>

      <div className="mb-5 grid gap-5 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader
            title="Regional assets & revenue trend"
            sub="CY 2002–2025 · Source: BetterGov /regions/{code}"
            right={
              <SourceReference
                label={`BetterGov region ${r.code}`}
                href="https://audits.bettergov.ph/docs"
              />
            }
          />
          <ChartShell>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 12, bottom: 0, left: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="year"
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={fmtAxisB}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                  width={64}
                />
                <Tooltip
                  formatter={(v: unknown) => fmtPhpShort(Number(v) * 1e9)}
                  labelFormatter={(y) => `CY ${y}`}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="assetsB"
                  name="Assets"
                  stroke="#1d4ed8"
                  strokeWidth={2}
                  fill="#1d4ed8"
                  fillOpacity={0.12}
                />
                <Area
                  type="monotone"
                  dataKey="revenueB"
                  name="Revenue"
                  stroke="#d4a843"
                  strokeWidth={2}
                  fill="#d4a843"
                  fillOpacity={0.08}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartShell>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader title="Latest year by LGU tier" sub="Most recent published year per tier" />
          {tiers.length === 0 ? (
            <div className="p-5 text-sm text-slate-400">
              No tier series returned by the API for this region.
            </div>
          ) : (
            <div className="scroll-thin overflow-x-auto">
              <table className="data-table w-full min-w-[420px] border-collapse text-left">
                <thead>
                  <tr>
                    <th className={thCls}>Tier · Year</th>
                    <th className={thNumCls}>LGUs</th>
                    <th className={thNumCls}>Assets</th>
                    <th className={thNumCls}>Revenue</th>
                    <th className={thNumCls}>Surplus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tiers.map(({ tier, latest }) => (
                    <tr key={tier}>
                      <td className={cn(tdCls, "font-bold text-navy")}>
                        {titleCaseType(tier)}{" "}
                        <span className="tnum font-medium text-slate-400">· CY {latest?.year}</span>
                      </td>
                      <td className={tdNumCls}>{fmtNum(latest?.lguCount)}</td>
                      <td className={tdNumCls}>{fmtPhpShort(latest?.assets)}</td>
                      <td className={tdNumCls}>{fmtPhpShort(latest?.revenue)}</td>
                      <td className={tdNumCls}>{fmtPhpShort(latest?.surplus)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <Card>
        <CardHeader
          title={`LGU roster — ${r.name}`}
          sub={`${fmtNum(d.totalMatching)} LGUs matching filter`}
          right={
            <SourceReference label="BetterGov directory" href="https://audits.bettergov.ph/docs" />
          }
        />
        <div className="flex flex-wrap items-end gap-3 border-b border-slate-100 p-4">
          <div className="w-52">
            <FilterSelect
              label="LGU type"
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
          </div>
          {state.loading && <span className="pb-2 text-xs text-slate-400">Loading…</span>}
        </div>

        {d.lgus.length === 0 && !state.loading ? (
          <div className="p-5">
            <EmptyState
              title="No LGUs in this view"
              message="No LGUs match this filter in the API response."
            />
          </div>
        ) : (
          <div className="scroll-thin overflow-x-auto">
            <table className="data-table w-full min-w-[860px] border-collapse text-left">
              <thead>
                <tr>
                  <th className={thCls}>LGU</th>
                  <th className={thCls}>Type</th>
                  <th className={thCls}>Income class</th>
                  <th className={thNumCls}>Assets</th>
                  <th className={thNumCls}>Revenue</th>
                  <th className={thCls}>Latest opinion</th>
                  <th className={thNumCls}>Findings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {d.lgus.map((l) => (
                  <tr key={l.slug}>
                    <td className={tdCls}>
                      <Link
                        to={`/agencies/${l.slug}`}
                        className="font-display text-sm font-bold text-navy"
                      >
                        {l.name}
                        {l.province ? (
                          <span className="font-medium text-slate-400"> · {l.province}</span>
                        ) : null}
                      </Link>
                    </td>
                    <td className={tdCls}>{titleCaseType(l.type)}</td>
                    <td className={tdCls}>{l.income_class ? `${l.income_class} class` : "—"}</td>
                    <td className={cn(tdNumCls, "font-bold text-navy")}>
                      {fmtPhpShort(l.latest_assets_php)}
                    </td>
                    <td className={tdNumCls}>{fmtPhpShort(l.latest_revenue_php)}</td>
                    <td className={tdCls}>
                      <OpinionBadge opinion={l.latest_opinion} />
                    </td>
                    <td
                      className={cn(
                        tdNumCls,
                        (l.latest_findings_count ?? 0) > 0 && "font-bold text-red-600",
                      )}
                    >
                      {l.latest_findings_count ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
          <p className="text-xs text-slate-400">
            Page {page} of {fmtNum(totalPages)}
          </p>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold disabled:opacity-40"
            >
              Previous
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
