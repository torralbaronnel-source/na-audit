import { useEffect, useState } from "react";
import { Link, useSearchParams } from "../lib/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useApi } from "../hooks/useApi";
import { getOpinions } from "../services/api/betterGovApi";
import {
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  FilterSelect,
  LoadingSkeleton,
  OpinionBadge,
  PageHeader,
  SourceReference,
  StatCard,
  inputCls,
  tdCls,
  tdNumCls,
  thCls,
  thNumCls,
} from "../components/ui";
import { ChartShell } from "../components/Layout";
import { fmtNum, fmtPhpShort, titleCaseType } from "../lib/format";
import { cn } from "../lib/cn";

const PAGE_SIZE = 25;
const REGIONS = [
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
];
const OPINIONS = ["Unmodified", "Qualified", "Adverse", "Disclaimer", "Not Audited"];

export default function Opinions() {
  const [params, setParams] = useSearchParams();
  const opinion = params.get("opinion") ?? "";
  const type = params.get("type") ?? "";
  const region = params.get("region") ?? "";
  const q = params.get("q") ?? "";
  const page = Math.max(1, Number(params.get("page") ?? "1"));
  const [draftQ, setDraftQ] = useState(q);

  useEffect(() => setDraftQ(q), [q]);

  function update(patch: Record<string, string>) {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === "") next.delete(k);
      else next.set(k, v);
    }
    if (!("page" in patch)) next.delete("page");
    setParams(next, { replace: true });
  }

  const state = useApi(
    (s) =>
      getOpinions(
        {
          opinion: opinion || undefined,
          type: type || undefined,
          region: region || undefined,
          q: q || undefined,
          limit: PAGE_SIZE,
          offset: (page - 1) * PAGE_SIZE,
        },
        s,
      ),
    [opinion, type, region, q, page],
  );

  const d = state.data;
  const fs = d?.findingsSummary;
  const totalPages = Math.max(1, Math.ceil((d?.totalMatching ?? 0) / PAGE_SIZE));
  const chartData = (d?.opinionsByYear ?? []).map((o) => ({
    year: o.year,
    Unmodified: o.Unmodified ?? 0,
    Qualified: o.Qualified ?? 0,
    Adverse: o.Adverse ?? 0,
    Disclaimer: o.Disclaimer ?? 0,
    "Not Audited": o["Not Audited"] ?? 0,
  }));

  return (
    <div>
      <PageHeader
        eyebrow="Opinion Explorer"
        title="COA Audit Opinions by LGU"
        description="Filter LGUs by their latest COA audit opinion, type, region or name — powered by the BetterGov /opinions endpoint. The chart below is the national opinion distribution; the table is your filtered list."
      />

      {state.loading && !d && <LoadingSkeleton rows={6} />}
      {state.error && !d && <ErrorState message={state.error} onRetry={state.reload} />}

      {d && (
        <div className="fade-up space-y-5">
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <StatCard
              label="Matching LGUs"
              value={fmtNum(d.totalMatching)}
              sub="Latest opinion matches your filters"
            />
            <StatCard
              label="Indexed findings (national)"
              value={fs ? fmtNum(fs.totalFindings) : "Not published"}
              sub={
                fs
                  ? `CY ${fs.yearsCovered[0]}–${fs.yearsCovered[fs.yearsCovered.length - 1]} · ${fmtNum(fs.lguCountWithFindings)} LGUs`
                  : "Findings summary unavailable"
              }
              accent="#dc2626"
            />
            <StatCard
              label="Top finding category"
              value={fs?.byCategory?.length ? fs.byCategory[0].category : "—"}
              sub={
                fs?.byCategory?.[0]
                  ? `${fmtNum(fs.byCategory[0].count)} findings (CY 2017–2025)`
                  : ""
              }
              accent="#d97706"
            />
            <StatCard
              label="Latest opinion year in data"
              value={
                d.opinionsByYear.length
                  ? `CY ${d.opinionsByYear[d.opinionsByYear.length - 1].year}`
                  : "—"
              }
              sub="National distribution shown below"
            />
          </div>

          <Card>
            <CardHeader
              title="National audit opinion distribution"
              sub="All LGUs per audited year · Source: BetterGov API /opinions"
              right={
                <SourceReference
                  label="audits.bettergov.ph/api/v1/opinions"
                  href="https://audits.bettergov.ph/docs"
                />
              }
            />
            <ChartShell>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, bottom: 0, left: 4 }}>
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

          <Card>
            <CardHeader title="Filtered LGUs" sub="Latest published opinion per LGU" />
            <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block">
                <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Search
                </span>
                <span className="relative block">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={draftQ}
                    onChange={(e) => {
                      setDraftQ(e.target.value);
                      update({ q: e.target.value.trim() });
                    }}
                    placeholder="Name or province"
                    className={cn(inputCls, "w-full pl-9")}
                  />
                </span>
              </label>
              <FilterSelect
                label="Latest opinion"
                value={opinion}
                onChange={(v) => update({ opinion: v })}
                options={[
                  { value: "", label: "Any opinion" },
                  ...OPINIONS.map((o) => ({ value: o, label: o })),
                ]}
              />
              <FilterSelect
                label="Type"
                value={type}
                onChange={(v) => update({ type: v })}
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
                onChange={(v) => update({ region: v })}
                options={[
                  { value: "", label: "All regions" },
                  ...REGIONS.map((r) => ({ value: r, label: r })),
                ]}
              />
            </div>

            {state.loading && (
              <div className="p-4">
                <LoadingSkeleton rows={3} />
              </div>
            )}
            {!state.loading && d.lgus.length === 0 && (
              <div className="p-5">
                <EmptyState
                  title="No LGUs match these filters"
                  message="Try a wider combination — e.g. clear the region or pick Qualified instead of Adverse (Adverse opinions are rare nationally)."
                />
              </div>
            )}
            {d.lgus.length > 0 && (
              <div className="scroll-thin overflow-x-auto">
                <table className="data-table w-full min-w-[900px] border-collapse text-left">
                  <thead>
                    <tr>
                      <th className={thCls}>LGU</th>
                      <th className={thCls}>Type · Region</th>
                      <th className={thCls}>Income class</th>
                      <th className={thNumCls}>Assets</th>
                      <th className={thNumCls}>Revenue</th>
                      <th className={thCls}>Latest opinion</th>
                      <th className={thNumCls}>Findings (latest yr)</th>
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
                          <span className="block text-[11px]">
                            <Link
                              to={`/agencies/${l.slug}/report`}
                              className="font-bold text-brand"
                            >
                              Office report
                            </Link>
                          </span>
                        </td>
                        <td className={tdCls}>
                          {titleCaseType(l.type)} ·{" "}
                          <span className="font-semibold text-slate-500">{l.region}</span>
                        </td>
                        <td className={tdCls}>
                          {l.income_class ? `${l.income_class} class` : "—"}
                        </td>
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
                  onClick={() => update({ page: String(page - 1) })}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" /> Previous
                </button>
                <button
                  disabled={page >= totalPages}
                  onClick={() => update({ page: String(page + 1) })}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold disabled:opacity-40"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
