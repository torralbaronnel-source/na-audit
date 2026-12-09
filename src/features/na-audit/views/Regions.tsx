import { Link } from "../lib/navigation";
import { Map as MapIcon } from "lucide-react";
import { useApi } from "../hooks/useApi";
import { listRegions } from "../services/api/betterGovApi";
import {
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  PageHeader,
  SourceReference,
  tdCls,
  tdNumCls,
  thCls,
  thNumCls,
} from "../components/ui";
import { fmtNum, fmtPhpShort } from "../lib/format";
import { cn } from "../lib/cn";

export default function Regions() {
  const state = useApi((s) => listRegions(s));
  const regions = [...(state.data?.regions ?? [])].sort(
    (a, b) => (b.latestAssets ?? 0) - (a.latestAssets ?? 0),
  );

  return (
    <div>
      <PageHeader
        eyebrow="Regions Explorer"
        title="Philippine Regions"
        description="All 18 regions in the COA LGU dataset: latest assets, revenue, equity, LGU counts, and CY 2025 Unmodified-opinion rates. Open a region for its 24-year trend, tier breakdown, and full LGU roster."
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">
          <MapIcon className="h-3.5 w-3.5 text-brand" /> 18 regions · BetterGov /regions
        </span>
      </PageHeader>

      {state.loading && <LoadingSkeleton rows={8} />}
      {state.error && !state.loading && <ErrorState message={state.error} onRetry={state.reload} />}
      {state.data && regions.length === 0 && (
        <EmptyState
          title="No regions returned"
          message="The API returned no regional summaries. Na-Audit does not fabricate regions."
        />
      )}

      {regions.length > 0 && (
        <Card className="overflow-hidden">
          <CardHeader
            title="Regions by total assets (latest year)"
            sub="CY 2025 unless noted · Source: BetterGov API /regions"
            right={
              <SourceReference
                label="audits.bettergov.ph/api/v1/regions"
                href="https://audits.bettergov.ph/docs"
              />
            }
          />
          <div className="scroll-thin overflow-x-auto">
            <table className="data-table w-full min-w-[900px] border-collapse text-left">
              <thead>
                <tr>
                  <th className={thCls}>Region</th>
                  <th className={thNumCls}>LGUs</th>
                  <th className={thNumCls}>Assets</th>
                  <th className={thNumCls}>Revenue</th>
                  <th className={thNumCls}>Equity</th>
                  <th className={thCls}>Unmodified rate (CY 2025)</th>
                  <th className={thCls}>Island group</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {regions.map((r) => {
                  const rate = r.unmodifiedRate2025 ?? 0;
                  return (
                    <tr key={r.code}>
                      <td className={tdCls}>
                        <Link
                          to={`/regions/${r.code}`}
                          className="font-display text-sm font-bold text-navy"
                        >
                          {r.name}
                        </Link>
                        <span className="tnum ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                          {r.code}
                        </span>
                      </td>
                      <td className={tdNumCls}>{fmtNum(r.latestLguCount)}</td>
                      <td className={cn(tdNumCls, "font-bold text-navy")}>
                        {fmtPhpShort(r.latestAssets)}
                      </td>
                      <td className={tdNumCls}>{fmtPhpShort(r.latestRevenue)}</td>
                      <td className={tdNumCls}>{fmtPhpShort(r.latestEquity)}</td>
                      <td className={tdCls}>
                        <span className="flex items-center gap-2">
                          <span className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                            <span
                              className="block h-full rounded-full bg-emerald-600"
                              style={{ width: `${Math.min(100, rate)}%` }}
                            />
                          </span>
                          <span className="tnum text-xs font-bold text-slate-700">{rate}%</span>
                        </span>
                      </td>
                      <td className={tdCls}>{r.islandGroup ?? "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
