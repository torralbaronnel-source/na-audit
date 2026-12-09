import { useMemo } from "react";
import { Link, useParams } from "../lib/navigation";
import { ArrowLeft, ExternalLink, FileText, Languages, Printer } from "lucide-react";
import { categoryPlain, laymanFindingLines, opinionPlain } from "../lib/glossary";
import { useApi } from "../hooks/useApi";
import { getLgu } from "../services/api/betterGovApi";
import { coaLinks } from "../services/api/coaApi";
import {
  agencyDisplayName,
  findRecurrences,
  flattenFindings,
} from "../services/adapters/auditAdapter";
import {
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  OpinionBadge,
  SourceReference,
  tdCls,
  tdNumCls,
  thCls,
  thNumCls,
} from "../components/ui";
import { cn } from "../lib/cn";
import { fmtNum, fmtPct, fmtPhp, fmtPhpShort, titleCaseType } from "../lib/format";

/**
 * Office Summary Report — a printable, evidence-presentation summary of one
 * office/LGU from live COA data (via BetterGov). Descriptive documented signals
 * only: Na-Audit does not determine compliance or declare anomalies; COA does.
 */

const OPINION_RANK: Record<string, number> = {
  Unmodified: 0,
  Qualified: 1,
  Adverse: 2,
  Disclaimer: 2,
  "Not Audited": 3,
};

export default function OfficeReport() {
  const { slug = "" } = useParams();
  const state = useApi((s) => getLgu(slug, undefined, s), [slug]);
  const env = state.data;
  const d = env?.data;

  const findings = useMemo(() => (env ? flattenFindings(env) : []), [env]);
  const recurrences = useMemo(() => findRecurrences(findings), [findings]);

  if (state.loading) return <LoadingSkeleton rows={8} />;
  if (state.error || !env || !d)
    return (
      <ErrorState message={state.error ?? "Office dossier not found."} onRetry={state.reload} />
    );

  const p = d.profile;
  const rs = d.reconstructed_statement;
  const name = agencyDisplayName(p);
  const generated = new Date().toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // --- Documented signals (descriptive facts computed from published data) ---
  const opinionsAsc = [...(d.audit_opinions ?? [])].sort((a, b) => a.fy - b.fy);
  const transitions: { fy: number; from: string; to: string; downgrade: boolean }[] = [];
  for (let i = 1; i < opinionsAsc.length; i++) {
    const prev = opinionsAsc[i - 1];
    const cur = opinionsAsc[i];
    if (prev && cur && prev.opinion !== cur.opinion) {
      transitions.push({
        fy: cur.fy,
        from: prev.opinion,
        to: cur.opinion,
        downgrade: (OPINION_RANK[cur.opinion] ?? 0) > (OPINION_RANK[prev.opinion] ?? 0),
      });
    }
  }

  const timelineAsc = [...(d.timeline_financials ?? [])].sort((a, b) => a.fy - b.fy);
  const deficitYears = timelineAsc.filter((t) => (t.surplus ?? 0) < 0);

  type Swing = {
    metric: string;
    fromYear: number;
    toYear: number;
    pct: number;
    from: number;
    to: number;
  };
  const swings: Swing[] = [];
  const metrics: { key: "assets" | "liabilities" | "equity"; label: string }[] = [
    { key: "assets", label: "Assets" },
    { key: "liabilities", label: "Liabilities" },
    { key: "equity", label: "Equity" },
  ];
  for (const m of metrics) {
    for (let i = 1; i < timelineAsc.length; i++) {
      const prev = timelineAsc[i - 1][m.key];
      const cur = timelineAsc[i][m.key];
      if (prev == null || cur == null || prev === 0) continue;
      swings.push({
        metric: m.label,
        fromYear: timelineAsc[i - 1].fy,
        toYear: timelineAsc[i].fy,
        pct: ((cur - prev) / Math.abs(prev)) * 100,
        from: prev,
        to: cur,
      });
    }
  }
  const topSwings = swings.sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct)).slice(0, 5);

  const statedAmounts = findings.filter((f) => f.amount != null);
  const totalStated = statedAmounts.reduce((s, f) => s + (f.amount ?? 0), 0);
  const largest = [...statedAmounts].sort((a, b) => (b.amount ?? 0) - (a.amount ?? 0))[0];

  const findingsByYear = [...findings].sort((a, b) => b.fy - a.fy);
  const hasSignals =
    transitions.some((t) => t.downgrade) ||
    deficitYears.length > 0 ||
    recurrences.length > 0 ||
    topSwings.length > 0;

  // --- Layman's summary lines (plain Taglish, template-based on published data) ---
  const latestOpinionStr =
    rs?.audit_opinion?.opinion ?? opinionsAsc[opinionsAsc.length - 1]?.opinion;
  const opPlain = opinionPlain(latestOpinionStr);
  const categoryCounts = new Map<string, number>();
  for (const f of findings)
    categoryCounts.set(f.category, (categoryCounts.get(f.category) ?? 0) + 1);
  const topCategory = [...categoryCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  const laymanSummary: string[] = [
    `Pinakabagong hatol ni COA (${latestOpinionStr ? `CY ${rs?.fiscal_year ?? ""}` : ""}): ${opPlain.ibigSabihin}`,
    findings.length
      ? `Sa CY 2017–2025, may ${fmtNum(findings.length)} na itemised findings si COA para sa opisina — ibig sabihin, ${fmtNum(findings.length)} na isyu ang nakita at isinulat nila sa report. Kung pagsasama-samahin ang mga halagang tahasang binanggit ni COA, aabot ito sa ${fmtPhp(totalStated)}. Ulitin ko: hindi ito listahan ng "ninakaw na pera" — ito ang mga halagang apektado ng mga isyung nakita ni COA ayon sa kanilang report.`
      : `Sa CY 2017–2025, walang itemised findings na kasama sa dataset na ito para sa opisina. Hindi ibig sabihin nito na malinis ang audit — ibig sabihin lang, walang detalyadong findings na nailabas sa API na ito; tingnan ang orihinal na COA report.`,
  ];
  if (topCategory) {
    const cat = categoryPlain(topCategory[0]);
    laymanSummary.push(
      `Pinakamaraming isyu ay tungkol sa ${cat.label.toLowerCase()} (${fmtNum(topCategory[1])} findings). ${cat.ano} ${cat.bakit}`,
    );
  }
  if (deficitYears.length > 0) {
    laymanSummary.push(
      `May taon ding mas malaki ang ginastos kaysa pumasok (deficit) ayon sa statements: CY ${deficitYears.map((t) => t.fy).join(", ")}. Sa madaling salita, sa mga taong iyon, mas marami ang lumabas na pera kaysa pumasok.`,
    );
  }
  if (recurrences.length > 0) {
    laymanSummary.push(
      `May ilang isyu na paulit-ulit lumabas sa magkakaibang taon (hal. ${recurrences
        .slice(0, 2)
        .map((g) => `${g.category} noong CY ${g.years.join(", ")}`)
        .join(
          "; ",
        )}). Pag paulit-ulit ang parehong isyu, senyales ito na hindi pa tuluyang naaayos ayon sa dokumento — ito mismo ang tinututukan ng tanong na "Naaksyunan na ba?"`,
    );
  }
  laymanSummary.push(
    `Paano basahin ang report na ito? (1) Tingnan ang hatol ni COA (opinion) — dito nagsisimula ang kwento. (2) Basahin ang findings sa ibaba sa orihinal na salita ni COA. (3) Gamitin ang "Paliwanag" sa bawat finding kung may hindi malinaw na termino, o ang buong Glossary. Para malaman kung naayos na ng opisina ang mga isyu, hanapin ang kanilang AAPSI at ang susunod na COA report — may gabay sa Recommendation Tracker kung saan ito makikita. Ang orihinal na COA report pa rin ang pinaka-authoritative.`,
  );

  return (
    <div className="fade-up">
      <nav className="mb-4 text-xs text-slate-400 print:hidden" aria-label="Breadcrumb">
        <Link to="/agencies" className="hover:text-brand">
          Agencies &amp; LGUs
        </Link>
        <span className="mx-1.5">/</span>
        <Link to={`/agencies/${slug}`} className="hover:text-brand">
          {name}
        </Link>
        <span className="mx-1.5">/</span>
        <span className="font-semibold text-slate-600">Office Summary Report</span>
      </nav>

      <div className="mb-5 flex flex-wrap items-start justify-between gap-4 print:hidden">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand">
            Office Summary Report
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-navy sm:text-3xl">
            {name}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Generated {generated} · Live COA data via BetterGov.ph · Evidence presentation — see
            basis note below
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to={`/agencies/${slug}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-navy"
          >
            <ArrowLeft className="h-4 w-4" /> Full profile
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white"
          >
            <Printer className="h-4 w-4" /> Print / Save as PDF
          </button>
        </div>
      </div>

      {/* Layman's summary — FIRST thing to read, before any numbers */}
      <Card className="mb-5 border-gold/50 bg-[#fffdf5] shadow-[0_2px_12px_rgba(212,168,67,0.18)]">
        <CardHeader
          title="Buod para sa lahat — Paliwanag sa madaling salita"
          sub="Layman's summary in Taglish · Para sa students at researchers · Basahin muna ito bago ang mga numero sa ibaba"
          right={<Languages className="h-4 w-4 text-brand print:hidden" />}
        />
        <div className="space-y-3 px-5 py-4 text-sm leading-relaxed text-slate-600">
          {laymanSummary.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
          <p className="text-xs text-slate-400">
            Hindi kabisado ang isang termino? Buksan ang{" "}
            <Link to="/glossary" className="font-bold text-brand hover:underline print:hidden">
              Glossary — Audit Terms Paliwanag
            </Link>
            <span className="print:inline"> (Audit Terms — Paliwanag)</span>.
          </p>
        </div>
      </Card>

      {/* Report header block (prints cleanly) */}
      <div className="mb-5 rounded-xl border-2 border-navy bg-white p-5 print:shadow-none sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand">
              Na-Audit · Office Summary Report
            </p>
            <h2 className="font-display mt-1 text-2xl font-extrabold text-navy">{name}</h2>
            <p className="mt-1 text-sm text-slate-500">
              {titleCaseType(p.type)} · {p.region} · {p.islandGroup ?? ""}
              {p.incomeClass ? ` · ${p.incomeClass} income class` : ""}
              {p.cityClass ? ` · ${p.cityClass}` : ""}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              PSGC {p.psgc ?? "n/a"}
              {p.pop2024 ? ` · Population reference (2024): ${fmtNum(p.pop2024)}` : ""}
            </p>
          </div>
          <div className="text-right">
            {rs?.audit_opinion && <OpinionBadge opinion={rs.audit_opinion.opinion} />}
            <p className="mt-1.5 text-xs text-slate-400">
              Latest inspected year: CY {rs?.fiscal_year ?? env.meta.inspected_year ?? "—"}
              {rs?.accounting_standard ? ` · ${rs.accounting_standard}` : ""}
            </p>
            <p className="text-xs text-slate-400">Generated {generated}</p>
          </div>
        </div>
        <dl className="tnum mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            ["Total assets", rs?.statement_of_financial_position?.assets_php],
            ["Total liabilities", rs?.statement_of_financial_position?.liabilities_php],
            ["Government equity", rs?.statement_of_financial_position?.equity_php],
            ["Revenue", rs?.statement_of_financial_performance?.revenue_php],
            ["Expenses", rs?.statement_of_financial_performance?.expenses_php],
            ["Surplus / (deficit)", rs?.statement_of_financial_performance?.surplus_deficit_php],
            ["Cash, ending", rs?.statement_of_cash_flows?.cash_ending_php],
            ["Assets per capita", d.per_capita_metrics?.assets_per_capita_php],
          ].map(([label, v]) => (
            <div key={label as string} className="rounded-lg bg-slate-50 px-3 py-2.5">
              <dt className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                {label}
              </dt>
              <dd className="mt-0.5 break-all text-sm font-extrabold text-navy">
                {fmtPhpShort(v as number | undefined)}
              </dd>
              <dd className="tnum text-[11px] text-slate-400">{fmtPhp(v as number | undefined)}</dd>
            </div>
          ))}
        </dl>
        {(rs?.statement_of_financial_position?.assets_yoy_pct != null || rs?.equation_checks) && (
          <p className="tnum mt-3 text-xs leading-relaxed text-slate-400">
            {rs?.statement_of_financial_position?.assets_yoy_pct != null && (
              <>
                Year-on-year (inspected year): assets{" "}
                {fmtPct(rs?.statement_of_financial_position?.assets_yoy_pct)}, revenue{" "}
                {fmtPct(rs?.statement_of_financial_performance?.revenue_yoy_pct)}, surplus{" "}
                {fmtPct(
                  rs?.statement_of_financial_performance?.surplus_deficit_php != null
                    ? rs?.statement_of_financial_performance?.surplus_yoy_pct
                    : null,
                )}
                {". "}
              </>
            )}
            {rs?.equation_checks && (
              <>
                Statement equation checks as published: equity difference{" "}
                {fmtPhp(rs.equation_checks["equity_check_diff_php"])}, surplus difference{" "}
                {fmtPhp(rs.equation_checks["surplus_check_diff_php"])}, cash difference{" "}
                {fmtPhp(rs.equation_checks["cash_check_diff_php"])} (0 / ₱0.00 = balanced).
              </>
            )}
          </p>
        )}
        <p className="mt-4 text-xs leading-relaxed text-slate-400">
          Basis: figures from COA Annual Financial Reports as normalised by BetterGov.ph
          {env.meta.source_file
            ? ` (inspected volume ${env.meta.source_file}${env.meta.source_page ? `, p. ${env.meta.source_page}` : ""})`
            : ""}
          . Itemised findings cover CY 2017–2025. This report republishes documented data; it does
          not audit the office and does not determine compliance, irregularity, or anomaly — those
          determinations belong to COA.
        </p>
      </div>

      {/* Mga senyales — plain-language observations from COA's numbers */}
      <Card className="mb-5">
        <CardHeader
          title="Mga senyales na makikita sa numero ni COA"
          sub="Mga simpleng pattern sa datos — hindi ito hatol ng Na-Audit. Ang hatol ay kay COA pa rin."
        />
        {!hasSignals ? (
          <div className="p-5">
            <EmptyState
              title="Walang senyales na makita"
              message="Kakaunti ang datos na nailabas para makagawa ng mga simpleng obserbasyong ito. Ang statements at findings sa ibaba ay buo pa ring makikita."
            />
          </div>
        ) : (
          <>
            <p className="border-b border-slate-100 px-5 py-3 text-sm leading-relaxed text-slate-600">
              Bakit may bahaging ito? Para hindi mo na kailangang basahin ang buong report para
              makita ang malalaking kwento. Bawat linya sa ibaba ay simpleng obserbasyon lang mula
              sa numero ni COA, may paliwanag sa tabi.
            </p>
            <ul className="divide-y divide-slate-100 text-sm">
              {transitions
                .filter((t) => t.downgrade)
                .map((t) => (
                  <li key={`tr-${t.fy}`} className="flex flex-wrap items-center gap-2 px-5 py-3">
                    <span className="rounded-md bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-700 ring-1 ring-red-600/20">
                      Bumaba ang hatol ni COA
                    </span>
                    <span className="text-slate-600">
                      Noong CY {t.fy}, ang tingin ni COA sa report ay naging mas mahigpit: mula{" "}
                      <strong className="text-navy">{t.from}</strong> patungong{" "}
                      <strong className="text-navy">{t.to}</strong>. Ibig sabihin, noong nakaraang
                      taon ay mas maayos ang tingin nila; ngayon, may mas maraming nakita silang
                      problema.
                    </span>
                  </li>
                ))}
              {deficitYears.length > 0 && (
                <li className="flex flex-wrap items-center gap-2 px-5 py-3">
                  <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700 ring-1 ring-amber-600/25">
                    Mas malaki ang gastos kaysa kita
                  </span>
                  <span className="tnum text-slate-600">
                    Sa CY {deficitYears.map((t) => t.fy).join(", ")}, mas malaki ang ginastos ng
                    opisina kaysa pumasok na pera — parang nag-overbudget. Hindi ito awtomatikong
                    mali (minsan sadyang malaki ang proyekto), pero ito ang sinasabi ng numero.
                  </span>
                </li>
              )}
              {topSwings.map((s) => (
                <li
                  key={`${s.metric}-${s.toYear}`}
                  className="flex flex-wrap items-center gap-2 px-5 py-3"
                >
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                    Malaking paggalaw ng numero
                  </span>
                  <span className="tnum text-slate-600">
                    {s.metric === "Assets"
                      ? "Ari-arian (assets)"
                      : s.metric === "Liabilities"
                        ? "Utang (liabilities)"
                        : "Equity (yaman ng LGU ayon sa libro)"}{" "}
                    ay nagbago ng <strong className="text-navy">{fmtPct(s.pct)}</strong> mula CY{" "}
                    {s.fromYear} ({fmtPhpShort(s.from)}) hanggang CY {s.toYear} ({fmtPhpShort(s.to)}
                    ). Malaki ito kumpara sa ibang taon — silipin sa statements at findings sa ibaba
                    kung bakit gumalaw nang ganito kalaki.
                  </span>
                </li>
              ))}
              {recurrences.map((g) => (
                <li
                  key={`rec-${g.category}`}
                  className="flex flex-wrap items-center gap-2 px-5 py-3"
                >
                  <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700 ring-1 ring-amber-600/25">
                    Paulit-ulit na isyu
                  </span>
                  <span className="text-slate-600">
                    Ang isyung “{g.category}” ay lumabas ulit-ulit sa CY {g.years.join(", ")}
                    {g.totalAmount != null ? (
                      <>
                        {" "}
                        · pinagsama-samang halaga{" "}
                        <span className="tnum font-bold text-navy">{fmtPhp(g.totalAmount)}</span>
                      </>
                    ) : null}
                    . Sa madaling salita, hindi ito bagong problema — ilang taon na itong nakikita
                    ni COA.{" "}
                    <span className="text-slate-400">
                      (Pagtutugma lang ito ayon sa kategorya, kaya hindi pa tiyak na iisa ang
                      sanhi.)
                    </span>
                  </span>
                </li>
              ))}
              {largest && (
                <li className="flex flex-wrap items-center gap-2 px-5 py-3">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                    Pinakamalaking halaga sa isang finding
                  </span>
                  <span className="tnum text-slate-600">
                    {fmtPhp(largest.amount)} ang pinakamalaking halagang binanggit ni COA sa isang
                    finding (CY {largest.fy} · {largest.category}
                    {largest.page
                      ? ` · ${largest.sourceFile ?? "COA volume"} p. ${largest.page}`
                      : ""}
                    ). Ito ang halagang apektado ng pinakamalaking isyu ayon sa report.
                  </span>
                </li>
              )}
            </ul>
          </>
        )}
        <div className="border-t border-slate-100 px-5 py-3 text-xs leading-relaxed text-slate-400">
          Paalala: ang mga ito ay simpleng pagbasa lang ng numero ni COA (pagbabago, pagbaba ng
          hatol, pag-ulit ng isyu). Hindi ito bintang ng Na-Audit laban sa opisina. Para sa opisyal
          na hatol, basahin ang findings sa ibaba at ang orihinal na report ni COA.
        </div>
      </Card>

      {/* Financial history table */}
      <Card className="mb-5">
        <CardHeader
          title="Financial history (assets · liabilities · equity)"
          sub="All published fiscal years · Exact pesos · Source: COA AFR via BetterGov"
        />
        <div className="scroll-thin overflow-x-auto">
          <table className="data-table w-full min-w-[920px] border-collapse text-left">
            <thead>
              <tr>
                <th className={thCls}>Fiscal year</th>
                <th className={thCls}>Standard</th>
                <th className={thNumCls}>Assets</th>
                <th className={thNumCls}>Liabilities</th>
                <th className={thNumCls}>Equity</th>
                <th className={thNumCls}>Revenue</th>
                <th className={thNumCls}>Expenses</th>
                <th className={thNumCls}>Surplus / (deficit)</th>
                <th className={thCls}>Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[...timelineAsc].reverse().map((t) => (
                <tr key={t.fy} className={cn((t.surplus ?? 0) < 0 && "bg-red-50/40")}>
                  <td className={cn(tdCls, "font-bold text-navy")}>CY {t.fy}</td>
                  <td className={tdCls}>{t.std ?? "—"}</td>
                  <td className={tdNumCls}>{fmtPhpShort(t.assets)}</td>
                  <td className={tdNumCls}>{fmtPhpShort(t.liabilities)}</td>
                  <td className={tdNumCls}>{fmtPhpShort(t.equity)}</td>
                  <td className={tdNumCls}>{fmtPhpShort(t.revenue)}</td>
                  <td className={tdNumCls}>{fmtPhpShort(t.expenses)}</td>
                  <td className={cn(tdNumCls, (t.surplus ?? 0) < 0 && "font-bold text-red-600")}>
                    {fmtPhpShort(t.surplus)}
                  </td>
                  <td className={cn(tdCls, "text-xs text-slate-400")}>
                    <FileText className="mr-1 inline h-3.5 w-3.5" />
                    {t.sourceFile ?? "—"}
                    {t.sourcePage ? ` p.${t.sourcePage}` : ""}
                  </td>
                </tr>
              ))}
              {timelineAsc.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-5 py-8 text-center text-sm text-slate-400">
                    No financial history published by the API for this office.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Opinion history */}
      <Card className="mb-5">
        <CardHeader title="COA audit opinion history" sub="Every published opinion year" />
        <div className="flex flex-wrap gap-2 px-5 py-4">
          {opinionsAsc.map((o) => (
            <span
              key={o.fy}
              className="inline-flex items-center gap-2 rounded-full bg-slate-50 py-1 pl-3 pr-1.5 text-xs ring-1 ring-slate-100"
            >
              <span className="font-bold text-slate-600">CY {o.fy}</span>
              <OpinionBadge opinion={o.opinion} />
              <span className="tnum px-1 text-slate-400">
                {fmtNum(o.findings?.length ?? 0)} findings
              </span>
            </span>
          ))}
          {opinionsAsc.length === 0 && (
            <p className="text-sm text-slate-400">
              No opinion years published by the API for this office.
            </p>
          )}
        </div>
      </Card>

      {/* Barangay aggregates (when published for this LGU) */}
      {(d.barangay_aggregates ?? []).length > 0 && (
        <Card className="mb-5">
          <CardHeader
            title="Barangay aggregates"
            sub="This LGU’s barangays with submitted financial statements, by fiscal year (from CY 2010)"
          />
          <div className="scroll-thin overflow-x-auto">
            <table className="data-table w-full min-w-[860px] border-collapse text-left">
              <thead>
                <tr>
                  <th className={thCls}>Fiscal year</th>
                  <th className={thNumCls}>Barangays with FS</th>
                  <th className={thNumCls}>Submission rate</th>
                  <th className={thNumCls}>Assets</th>
                  <th className={thNumCls}>Revenue</th>
                  <th className={thNumCls}>Expenses</th>
                  <th className={thNumCls}>Surplus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[...(d.barangay_aggregates ?? [])]
                  .sort((a, b) => b.fy - a.fy)
                  .map((b) => (
                    <tr key={b.fy}>
                      <td className={cn(tdCls, "font-bold text-navy")}>CY {b.fy}</td>
                      <td className={tdNumCls}>
                        {fmtNum(b.withFs)} / {fmtNum(b.totalBrgys)}
                      </td>
                      <td className={tdNumCls}>{fmtPct(b.subRate)}</td>
                      <td className={tdNumCls}>{fmtPhpShort(b.assets)}</td>
                      <td className={tdNumCls}>{fmtPhpShort(b.revenue)}</td>
                      <td className={tdNumCls}>{fmtPhpShort(b.expenses)}</td>
                      <td className={tdNumCls}>{fmtPhpShort(b.surplus)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Findings */}
      <Card className="mb-5">
        <CardHeader
          title={`Itemised COA findings (${findings.length})`}
          sub={`CY 2017–2025 · COA wording, stated amounts and pages · Total stated amounts: ${findings.length ? fmtPhp(totalStated) : "—"}`}
        />
        {findingsByYear.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="No itemised findings in the API"
              message="This does not mean the audit was clean — it means no findings are itemised for this office in the BetterGov dataset (coverage starts CY 2017). Check the original COA volume."
            />
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {findingsByYear.map((f) => (
              <li key={f.id} className="px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-navy px-2 py-0.5 text-[11px] font-bold text-white">
                    CY {f.fy}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                    {f.category}
                  </span>
                  <OpinionBadge opinion={f.opinion} />
                  {f.amount != null && (
                    <span className="tnum ml-auto text-sm font-bold text-navy">
                      {fmtPhp(f.amount)}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{f.text}</p>
                <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-[13px] leading-relaxed text-slate-600">
                  <span className="font-bold text-navy">Paliwanag: </span>
                  {laymanFindingLines(f, fmtPhp)[1]}{" "}
                  {f.amount != null ? laymanFindingLines(f, fmtPhp)[3] : ""}
                </p>
                <p className="mt-1.5 text-xs text-slate-400">
                  {f.sourceFile ?? "COA volume"}
                  {f.page ? ` · p. ${f.page}` : ""} · Ref {f.id} ·{" "}
                  <Link to={`/findings/${f.id}`} className="font-semibold text-brand print:hidden">
                    Open finding
                  </Link>
                </p>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5 text-sm leading-relaxed text-amber-900">
        <p className="font-bold">Sources &amp; limits of this report</p>
        <p className="mt-1 text-amber-800/90">
          Primary: Commission on Audit Annual Financial Reports (CY 2002–2025) and itemised opinion
          findings (CY 2017–2025), normalised and served by the{" "}
          <a
            className="font-bold underline"
            href="https://audits.bettergov.ph/docs"
            target="_blank"
            rel="noreferrer"
          >
            BetterGov.ph API
          </a>
          . Originals remain authoritative at the{" "}
          <a
            className="font-bold underline"
            href={coaLinks.annualAuditReports}
            target="_blank"
            rel="noreferrer"
          >
            COA Annual Audit Reports repository
          </a>
          . This summary covers LGUs in the BetterGov dataset; national agencies, GOCCs, companies
          and persons are not in this dataset and must be verified in COA publications directly.
        </p>
        <div className="mt-3">
          <SourceReference
            label="BetterGov dossier"
            href={env.meta.url}
            meta={`office ${slug} · generated ${generated}`}
          />
        </div>
        <p className="mt-2 flex items-center gap-1 text-xs text-amber-700">
          <ExternalLink className="h-3.5 w-3.5" /> Na-Audit is independent and not an official COA
          system.
        </p>
      </div>
    </div>
  );
}
