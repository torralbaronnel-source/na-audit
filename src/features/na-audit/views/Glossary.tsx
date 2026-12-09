import { useMemo, useState } from "react";
import { Link } from "../lib/navigation";
import { Languages, Search } from "lucide-react";
import { Card, CardHeader, EmptyState, PageHeader, inputCls } from "../components/ui";
import { CATEGORY_PLAIN, GLOSSARY, OPINION_PLAIN } from "../lib/glossary";
import { cn } from "../lib/cn";

/**
 * Audit Terms — Paliwanag. Para sa students at researchers: bawat technical
 * term ng COA may plain-English line at conversational Tagalog explanation.
 */
export default function Glossary() {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const terms = useMemo(
    () =>
      GLOSSARY.filter(
        (g) =>
          !query ||
          g.term.toLowerCase().includes(query) ||
          g.short.toLowerCase().includes(query) ||
          g.tagalog.toLowerCase().includes(query),
      ),
    [query],
  );

  return (
    <div>
      <PageHeader
        eyebrow="Audit Terms · Paliwanag"
        title="Mga termino ng COA, sa madaling salita"
        description="Hindi kailangan maging auditor, CPA o abogado para maintindihan ang report ng COA. Bawat technical term dito ay may plain-English na linya at paliwanag sa conversational Tagalog — para kahit hindi mo kabisado ang salita, magets mo kung ano ang sinabi sa report."
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">
          <Languages className="h-3.5 w-3.5 text-brand" /> {GLOSSARY.length} terms
        </span>
      </PageHeader>

      <label className="relative mb-5 block max-w-xl">
        <span className="sr-only">Search terms</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Halimbawa: liability, disallowance, equity…"
          className={cn(inputCls, "w-full pl-9")}
        />
      </label>

      <Card className="mb-5">
        <CardHeader
          title="Hatol ni COA sa report (audit opinions)"
          sub="Ang pinaka-importanteng salita sa bawat report — ano ang ibig sabihin ng bawat isa"
        />
        <div className="grid gap-3 p-5 md:grid-cols-2">
          {Object.entries(OPINION_PLAIN).map(([key, v]) => (
            <div key={key} className="rounded-xl bg-slate-50 p-4">
              <p className="font-display text-sm font-extrabold text-navy">{v.label}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{v.ibigSabihin}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="mb-5">
        <CardHeader
          title="Mga kategorya ng findings — ano ang ibig sabihin"
          sub="Ang 11 kategorya na ginagamit ng BetterGov/COA sa pag-grupo ng findings"
        />
        <div className="grid gap-3 p-5 md:grid-cols-2">
          {Object.entries(CATEGORY_PLAIN).map(([key, c]) => (
            <div key={key} className="rounded-xl bg-slate-50 p-4">
              <p className="font-display text-sm font-extrabold text-navy">{key}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wide text-slate-400">
                {c.label}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                <span className="font-semibold text-slate-700">Ano ito? </span>
                {c.ano}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                <span className="font-semibold text-slate-700">Bakit mahalaga? </span>
                {c.bakit}
              </p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Dictionary ng audit terms"
          sub="Hanapin ang salita — may English line at Tagalog paliwanag bawat isa"
        />
        {terms.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="Walang term na tugma"
              message="Subukan ang ibang salita — halimbawa “utang”, “pera”, o “hatol”."
            />
          </div>
        ) : (
          <dl className="divide-y divide-slate-100">
            {terms.map((g) => (
              <div key={g.term} className="px-5 py-4">
                <dt className="font-display text-[15px] font-extrabold capitalize text-navy">
                  {g.term}
                </dt>
                <dd className="mt-0.5 text-sm text-slate-500">{g.short}</dd>
                <dd className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600">
                  <span className="font-bold text-brand">Sa madaling salita: </span>
                  {g.tagalog}
                </dd>
              </div>
            ))}
          </dl>
        )}
        <div className="border-t border-slate-100 px-5 py-4 text-sm text-slate-500">
          May nakita kang term sa isang finding na wala rito? Buksan ang{" "}
          <Link to="/findings" className="font-bold text-brand hover:underline">
            Findings Registry
          </Link>{" "}
          at basahin ang orihinal na text ni COA — nandoon ang buong konteksto. Ang mga paliwanag
          dito ay gabay lang; ang orihinal na COA report pa rin ang authoritative.
        </div>
      </Card>
    </div>
  );
}
