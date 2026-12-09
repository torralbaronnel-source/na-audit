import { Link } from "../lib/navigation";
import { ExternalLink, ScrollText } from "lucide-react";
import { Card, CardHeader } from "./ui";
import { coaLinks } from "../services/api/coaApi";
import { GOV_SOURCES } from "../services/api/governmentSources";
import { cn } from "../lib/cn";

/**
 * Where the office's reply lives — implementation status is NOT in the
 * BetterGov API. The official records are documents: the agency/LGU's AAPSI
 * and the next COA Annual Audit Report (Part III status chapter). This panel
 * guides readers to those sources without inventing a status.
 * (Verified Dec 2026: fdpp.dilg.gov.ph no longer resolves in DNS, so the
 * DILG Full Disclosure portal is mentioned by name, not deep-linked.)
 */
export default function SourceTrail({ className }: { className?: string }) {
  return (
    <Card className={cn("mb-5", className)}>
      <CardHeader
        title="Saan makikita kung naaksyunan na ng opisina?"
        sub="Ang status ng rekomendasyon ay wala sa BetterGov API — nasa mga opisyal na dokumento ito. Tatlong lugar ang titingnan:"
      />
      <ol className="space-y-4 px-5 py-4 text-sm leading-relaxed text-slate-600">
        <li className="flex gap-3">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy font-display text-xs font-extrabold text-white">
            1
          </span>
          <p>
            <strong className="text-navy">Ang AAPSI ng opisina.</strong> Bawat ahensya at LGU ay
            nagsusumite kay COA ng <em>Agency Action Plan and Status of Implementation</em> (AAPSI)
            — dito nila isinulat ang plano nila at kung ano na ang status ng bawat rekomendasyon
            (nagagawa na, ginagawa pa lang, o hindi pa). Karamihan ay pinopost ito sa transparency
            page ng kanilang official website.{" "}
            <span className="font-semibold text-slate-700">
              Tip: i-search ang “AAPSI” kasama ang pangalan ng opisina.
            </span>
          </p>
        </li>
        <li className="flex gap-3">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy font-display text-xs font-extrabold text-white">
            2
          </span>
          <p>
            <strong className="text-navy">
              Ang susunod na COA Annual Audit Report ng parehong opisina (Part III).
            </strong>{" "}
            May chapter itong nagbibilang ng rekomendasyon ng nakaraang taon: ilan ang implemented,
            partially implemented, at hindi pa — at kung alin ang inulit (reiterated). Dito makikita
            kung may pagbabago na.{" "}
            <a
              href={coaLinks.annualAuditReports}
              target="_blank"
              rel="noreferrer"
              className="font-bold text-brand hover:underline"
            >
              COA Annual Audit Reports repository <ExternalLink className="inline h-3 w-3" />
            </a>
          </p>
        </li>
        <li className="flex gap-3">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy font-display text-xs font-extrabold text-white">
            3
          </span>
          <p>
            <strong className="text-navy">May PDF ka na? Buksan sa COA PDF Reader.</strong>{" "}
            I-download ang report o AAPSI PDF, tapos buksan dito para ma-search ang
            “recommendation”, “AAPSI”, o pangalan ng finding — buong text, sa browser lang, walang
            upload.{" "}
            <Link to="/pdf-reader" className="font-bold text-brand hover:underline">
              Open COA PDF Reader →
            </Link>
          </p>
        </li>
      </ol>
      <div className="border-t border-slate-100 px-5 py-3 text-xs leading-relaxed text-slate-400">
        <p>
          Dagdag konteksto: ang budget, utilization at procurement postings ng LGU (DILG Full
          Disclosure policy) ay nasa official websites ng LGU at regional DILG pages; ang DBM ay
          naglalathala ng budget execution documents.{" "}
          <a
            href={GOV_SOURCES.dbm.url}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-brand hover:underline"
          >
            DBM <ExternalLink className="inline h-3 w-3" />
          </a>{" "}
          ·{" "}
          <a
            href={GOV_SOURCES.coa.url}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-brand hover:underline"
          >
            COA <ExternalLink className="inline h-3 w-3" />
          </a>
        </p>
        <p className="mt-1.5 flex items-center gap-1.5">
          <ScrollText className="h-3.5 w-3.5 shrink-0" />
          Hanggang dito ang kaya ng API: Na-Audit ay hindi nagbibigay ng status na hindi nakasulat
          sa dokumento.
        </p>
      </div>
    </Card>
  );
}
