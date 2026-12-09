import { Link } from "../lib/navigation";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  BookOpen,
  Building2,
  ExternalLink,
  FileSearch,
  Landmark,
  Search,
  TriangleAlert,
} from "lucide-react";
import { useApi } from "../hooks/useApi";
import { getOpinions, getOverview } from "../services/api/betterGovApi";
import { coaLinks } from "../services/api/coaApi";
import {
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  OpinionBadge,
  SourceReference,
  StatCard,
} from "../components/ui";
import { ChartShell } from "../components/Layout";
import { fmtAxisB, fmtNum, fmtPhpShort } from "../lib/format";
import { agencyDisplayName } from "../services/adapters/auditAdapter";
import type { HighlightLgu } from "../types";

const CHART_COLORS = ["#1d4ed8", "#d4a843", "#15803d", "#7c3aed", "#dc2626", "#0891b2"];

function TopList({
  title,
  items,
  metric,
}: {
  title: string;
  items?: HighlightLgu[] | undefined;
  metric: (x: HighlightLgu) => number | undefined;
}) {
  if (!items?.length) return null;
  return (
    <Card>
      <CardHeader title={title} sub="Latest fiscal year (CY 2025) · BetterGov API" />
      <ul className="divide-y divide-slate-100">
        {items.slice(0, 5).map((x, i) => (
          <li key={x.slug}>
            <Link to={`/agencies/${x.slug}`} className="flex items-center gap-3 px-5 py-3">
              <span className="tnum grid h-6 w-6 shrink-0 place-items-center rounded-md bg-slate-100 text-[11px] font-extrabold text-slate-500">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-navy">{x.name}</span>
                <span className="block text-xs text-slate-400">
                  {[x.region, x.incomeClass && `${x.incomeClass} class`]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </span>
              {x.opinion && <OpinionBadge opinion={x.opinion} />}
              <span className="tnum shrink-0 text-sm font-bold text-slate-700">
                {fmtPhpShort(metric(x))}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function Dashboard() {
  const overview = useApi((s) => getOverview(s));
  const d = overview.data;
  const national = (d?.nationalByYear ?? []).map((y) => ({
    year: y.year,
    assetsB: (y.all?.assets ?? 0) / 1e9,
    revenueB: (y.all?.revenue ?? 0) / 1e9,
    submitted: y.all?.submittedCount ?? 0,
  }));
  const opinions = (d?.opinionsByYear ?? []).map((o) => ({
    year: o.year,
    Unmodified: o.Unmodified ?? 0,
    Qualified: o.Qualified ?? 0,
    Adverse: o.Adverse ?? 0,
    Disclaimer: o.Disclaimer ?? 0,
    "Not Audited": o["Not Audited"] ?? 0,
  }));
  const fs = d?.findingsSummary;
  const latestOpinion = d?.opinionsByYear?.[d.opinionsByYear.length - 1];

  const opinionSegments = latestOpinion
    ? [
        { label: "Unmodified", value: latestOpinion.Unmodified ?? 0, color: "#15803d" },
        { label: "Qualified", value: latestOpinion.Qualified ?? 0, color: "#d97706" },
        {
          label: "Adverse / Disclaimer",
          value: (latestOpinion.Adverse ?? 0) + (latestOpinion.Disclaimer ?? 0),
          color: "#dc2626",
        },
        { label: "Not Audited", value: latestOpinion["Not Audited"] ?? 0, color: "#94a3b8" },
      ]
    : [];

  return (
    <div>
      {/* Hero — BetterGov-style mission band with global agency search */}
      <section className="fade-up relative mb-5 overflow-hidden rounded-2xl bg-navy px-5 py-7 shadow-[0_8px_30px_rgba(23,37,84,0.25)] sm:px-8 sm:py-9">
        <span
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-gold to-gold"
          aria-hidden="true"
        />
        <div className="flex items-center gap-6">
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-gold">
              <span className="h-[3px] w-7 rounded-full bg-gold" aria-hidden="true" />
              Na-Audit · Public Dashboard
            </p>
            <h1 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Na-audit na. <span className="text-gold">Naaksyunan na ba?</span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
              A national overview built only from published COA data (via the BetterGov.ph API): LGU
              financial statements CY 2002–2025, audit opinions, and 36,921 itemised findings CY
              2017–2025. Where the API does not publish a metric, Na-Audit says so — it never shows
              a fabricated zero.
            </p>
            <form
              action="/agencies"
              method="get"
              className="mt-5 flex max-w-xl gap-2"
              role="search"
            >
              <label className="relative flex-1">
                <span className="sr-only">Search agencies and LGUs</span>
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
                <input
                  name="q"
                  placeholder="Search a province, city or municipality…"
                  className="w-full rounded-xl border border-white/20 bg-white py-3 pl-10 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-gold"
                />
              </label>
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-gold px-5 py-3 text-sm font-extrabold text-navy"
              >
                Search
              </button>
            </form>
            <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
              <span className="mr-1 font-semibold">Try:</span>
              {[
                ["Quezon City", "/agencies/city-quezon-city"],
                ["Cebu", "/agencies/province-cebu"],
                ["Makati", "/agencies/city-makati"],
              ].map(([label, to]) => (
                <Link
                  key={to}
                  to={to}
                  className="rounded-full border border-white/25 px-2.5 py-1 font-semibold text-slate-200"
                >
                  {label}
                </Link>
              ))}
              <a
                href={coaLinks.annualAuditReports}
                target="_blank"
                rel="noreferrer"
                className="ml-2 inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 font-semibold text-white ring-1 ring-white/20"
              >
                <BookOpen className="h-3.5 w-3.5" /> Official COA reports{" "}
                <ExternalLink className="h-3 w-3 opacity-70" />
              </a>
            </div>
          </div>
          <img
            src="/logo.svg"
            alt="Na-Audit mascot logo"
            className="hidden h-36 w-36 shrink-0 rounded-full bg-white p-1.5 shadow-lg lg:block xl:h-44 xl:w-44"
          />
        </div>
      </section>

      {overview.loading && <LoadingSkeleton rows={6} />}
      {overview.error && !overview.loading && (
        <ErrorState message={overview.error} onRetry={overview.reload} />
      )}

      {d && (
        <div className="fade-up space-y-5">
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <StatCard
              label="Agencies / LGUs covered"
              value={fmtNum(d.entityCount)}
              sub="Provinces, cities & municipalities in the COA AFR dataset (BetterGov scope)"
              icon={<Building2 className="h-4.5 w-4.5" />}
              spark={national.slice(-12).map((n) => n.submitted)}
            />
            <StatCard
              label="Fiscal years covered"
              value={d.years?.length ? `${d.years[0]}–${d.years[d.years.length - 1]}` : "—"}
              sub={`${d.years?.length ?? 0} years · NGAS → PPSAS → IPSAS accounting eras`}
              icon={<Landmark className="h-4.5 w-4.5" />}
              accent="#d4a843"
              spark={national.slice(-12).map((n) => n.assetsB)}
            />
            <StatCard
              label="Indexed audit findings"
              value={fs ? fmtNum(fs.totalFindings) : "Not published"}
              sub={
                fs
                  ? `CY ${fs.yearsCovered[0]}–${fs.yearsCovered[fs.yearsCovered.length - 1]} · ${fmtNum(fs.lguCountWithFindings)} LGUs with findings`
                  : "Findings summary unavailable from API"
              }
              icon={<FileSearch className="h-4.5 w-4.5" />}
              accent="#dc2626"
              spark={fs?.byYear.map((y) => y.count)}
            />
            <StatCard
              label="Recommendations tracked"
              value="AAPSI docs"
              sub="Implementation status lives in each office's AAPSI and the next COA report (Part III) — the Recommendation Tracker shows exactly where to look."
              icon={<TriangleAlert className="h-4.5 w-4.5" />}
              accent="#d97706"
            />
          </div>

          {latestOpinion && (
            <Card className="px-5 py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-bold text-navy">
                  Latest published opinions — CY {latestOpinion.year}
                  <span className="tnum ml-2 font-semibold text-slate-400">
                    {fmtNum(latestOpinion.total)} LGUs
                  </span>
                </p>
                <SourceReference
                  label="BetterGov /opinions"
                  href="https://audits.bettergov.ph/docs"
                />
              </div>
              <div
                className="mt-3 flex h-3.5 w-full overflow-hidden rounded-full bg-slate-100"
                role="img"
                aria-label={`Opinion distribution CY ${latestOpinion.year}: ${opinionSegments.map((s) => `${s.label} ${fmtNum(s.value)}`).join(", ")}`}
              >
                {opinionSegments.map((s) => (
                  <span
                    key={s.label}
                    style={{
                      width: `${latestOpinion.total ? (s.value / latestOpinion.total) * 100 : 0}%`,
                      background: s.color,
                    }}
                    title={`${s.label}: ${fmtNum(s.value)}`}
                  />
                ))}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
                {opinionSegments.map((s) => (
                  <div key={s.label} className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
                    <span className="font-semibold">{s.label}</span>
                    <span className="tnum ml-auto font-extrabold text-navy">{fmtNum(s.value)}</span>
                    <span className="tnum text-slate-400">
                      {latestOpinion.total
                        ? ((s.value / latestOpinion.total) * 100).toFixed(1)
                        : "0"}
                      %
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          <div className="grid gap-5 xl:grid-cols-2">
            <Card>
              <CardHeader
                title="National LGU assets & revenue"
                sub="All provinces, cities & municipalities · CY 2002–2025 · Source: BetterGov API /overview"
                right={
                  <SourceReference
                    label="audits.bettergov.ph/api/v1/overview"
                    href="https://audits.bettergov.ph/docs"
                  />
                }
              />
              <ChartShell>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={national} margin={{ top: 8, right: 12, bottom: 0, left: 4 }}>
                    <defs>
                      <linearGradient id="gAssets" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1d4ed8" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#1d4ed8" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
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
                      name="Total assets"
                      stroke="#1d4ed8"
                      strokeWidth={2}
                      fill="url(#gAssets)"
                    />
                    <Area
                      type="monotone"
                      dataKey="revenueB"
                      name="Total revenue"
                      stroke="#d4a843"
                      strokeWidth={2}
                      fill="#d4a843"
                      fillOpacity={0.08}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartShell>
            </Card>

            <Card>
              <CardHeader
                title="Audit opinions by year"
                sub="COA opinion distribution · Source: BetterGov API /overview"
                right={
                  <SourceReference
                    label="audits.bettergov.ph/api/v1/opinions"
                    href="https://audits.bettergov.ph/docs"
                  />
                }
              />
              <ChartShell>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={opinions} margin={{ top: 8, right: 12, bottom: 0, left: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="year"
                      tick={{ fontSize: 11, fill: "#64748b" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "#64748b" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="Unmodified" stackId="a" fill="#15803d" />
                    <Bar dataKey="Qualified" stackId="a" fill="#d97706" />
                    <Bar dataKey="Adverse" stackId="a" fill="#dc2626" />
                    <Bar dataKey="Disclaimer" stackId="a" fill="#991b1b" />
                    <Bar dataKey="Not Audited" stackId="a" fill="#94a3b8" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartShell>
            </Card>
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <Card>
              <CardHeader
                title="Findings by category"
                sub={
                  fs
                    ? `CY ${fs.yearsCovered[0]}–${fs.yearsCovered[fs.yearsCovered.length - 1]} · ${fmtNum(fs.totalFindings)} findings`
                    : ""
                }
              />
              {fs ? (
                <ChartShell>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={fs.byCategory}
                      layout="vertical"
                      margin={{ top: 4, right: 16, bottom: 0, left: 8 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                      <XAxis
                        type="number"
                        tick={{ fontSize: 11, fill: "#64748b" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="category"
                        width={150}
                        tick={{ fontSize: 11, fill: "#334155" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip formatter={(v: unknown) => fmtNum(Number(v))} />
                      <Bar dataKey="count" name="Findings" radius={[0, 6, 6, 0]}>
                        {fs.byCategory.map((c, i) => (
                          <Cell key={c.category} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </ChartShell>
              ) : (
                <div className="p-5">
                  <EmptyState
                    title="No findings summary"
                    message="The API did not return a findings summary for this view."
                  />
                </div>
              )}
            </Card>

            <Card>
              <CardHeader
                title="Findings by year"
                sub="Itemised findings start CY 2017 (Volume II)"
              />
              {fs ? (
                <ChartShell>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={fs.byYear} margin={{ top: 8, right: 12, bottom: 0, left: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis
                        dataKey="year"
                        tick={{ fontSize: 11, fill: "#64748b" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: "#64748b" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        formatter={(v: unknown) => fmtNum(Number(v))}
                        labelFormatter={(y) => `CY ${y}`}
                      />
                      <Bar dataKey="count" name="Findings" fill="#172554" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartShell>
              ) : (
                <div className="p-5">
                  <EmptyState
                    title="No yearly findings"
                    message="The API did not return yearly findings counts."
                  />
                </div>
              )}
            </Card>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            <TopList
              title="Largest provinces by assets"
              items={d.highlights?.topProvinces}
              metric={(x) => x.assets}
            />
            <TopList
              title="Largest cities by assets"
              items={d.highlights?.topCities}
              metric={(x) => x.assets}
            />
            <TopList
              title="Largest municipalities by assets"
              items={d.highlights?.topMunicipalities}
              metric={(x) => x.assets}
            />
            <TopList
              title="Highest assets per capita"
              items={d.highlights?.topPerCapita}
              metric={(x) => (x as HighlightLgu & { assetsPerCapita?: number }).assetsPerCapita}
            />
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                to: "/findings",
                t: "Explore findings",
                d: "Read the actual COA observation text, amounts and page numbers — per agency, per year.",
              },
              {
                to: "/recommendations",
                t: "Track recommendations",
                d: "See what the API does and does not publish about implementation — and where the original sits.",
              },
              {
                to: "/timeline",
                t: "Follow the timeline",
                d: "Track one agency’s opinions and recurring finding categories across audit years.",
              },
            ].map((c) => (
              <Link
                key={c.to}
                to={c.to}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.06)]"
              >
                <p className="font-display flex items-center gap-1 text-[15px] font-bold text-navy">
                  {c.t} <ArrowRight className="h-4 w-4 text-brand" />
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{c.d}</p>
              </Link>
            ))}
          </div>

          <p className="text-xs text-slate-400">
            Coverage note: the BetterGov API covers Local Government Units only (provinces, cities,
            municipalities). National Government Agencies and GOCCs are published by COA directly —
            see{" "}
            <a
              className="font-semibold text-brand hover:underline"
              href={coaLinks.annualAuditReports}
              target="_blank"
              rel="noreferrer"
            >
              COA Annual Audit Reports
            </a>
            . Explore LGUs with{" "}
            <Link className="font-semibold text-brand hover:underline" to="/agencies">
              the agency directory
            </Link>{" "}
            or verify live summary data on the{" "}
            <Link className="font-semibold text-brand hover:underline" to="/sources">
              Sources page
            </Link>
            .
          </p>
        </div>
      )}
    </div>
  );
}

// keep tree-shaken imports referenced (agencyDisplayName used by re-export consumers)
export { agencyDisplayName };
void getOpinions;
void OpinionBadge;
