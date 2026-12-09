import { useMemo, useState } from "react";
import { BookOpen, FileText, Link2, Search, ShieldCheck, Upload } from "lucide-react";
import { coaLinks } from "../services/api/coaApi";
import {
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  PageHeader,
  SourceReference,
  inputCls,
} from "../components/ui";
import { fmtNum } from "../lib/format";
import { cn } from "../lib/cn";

/**
 * COA PDF Reader (PRD Phase 4, client-side only).
 * The COA repository publishes PDFs but no browser API, and coa.gov.ph blocks
 * automated fetches — so the supported flow is: open the official PDF at COA,
 * download it, then open the file here. Text extraction runs entirely in this
 * browser tab (PDF.js); nothing is uploaded anywhere.
 */

interface ExtractedPage {
  page: number;
  text: string;
}

const KEYWORDS = [
  "recommend",
  "observation",
  "opinion",
  "amount",
  "finding",
  "deficien",
  "overstatement",
  "unliquidated",
  "suspension",
  "disallowance",
];

function snippetsFor(pages: ExtractedPage[], query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const out: { page: number; snippet: string }[] = [];
  for (const p of pages) {
    const hay = p.text.toLowerCase();
    let idx = hay.indexOf(q);
    let guard = 0;
    while (idx >= 0 && guard < 3) {
      const start = Math.max(0, idx - 90);
      const end = Math.min(p.text.length, idx + q.length + 140);
      out.push({ page: p.page, snippet: `…${p.text.slice(start, end).replace(/\s+/g, " ")}…` });
      idx = hay.indexOf(q, idx + q.length);
      guard++;
    }
  }
  return out.slice(0, 60);
}

export default function PdfReader() {
  const [fileName, setFileName] = useState("");
  const [pages, setPages] = useState<ExtractedPage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [url, setUrl] = useState("");
  const [urlError, setUrlError] = useState<string | null>(null);

  const stats = useMemo(() => {
    const chars = pages.reduce((s, p) => s + p.text.length, 0);
    const words = pages.reduce(
      (s, p) => s + (p.text.trim() ? p.text.trim().split(/\s+/).length : 0),
      0,
    );
    return { chars, words };
  }, [pages]);

  const hits = useMemo(() => snippetsFor(pages, query), [pages, query]);

  const keywordHits = useMemo(() => {
    if (!pages.length) return [] as { keyword: string; count: number; firstPage: number }[];
    return KEYWORDS.map((k) => {
      let count = 0;
      let firstPage = 0;
      for (const p of pages) {
        const c = p.text.toLowerCase().split(k).length - 1;
        if (c > 0) {
          count += c;
          if (!firstPage) firstPage = p.page;
        }
      }
      return { keyword: k, count, firstPage };
    }).filter((h) => h.count > 0);
  }, [pages]);

  async function extractFromBuffer(buf: ArrayBuffer, label: string) {
    setLoading(true);
    setError(null);
    setUrlError(null);
    try {
      const pdfjs: typeof import("pdfjs-dist") = await import("pdfjs-dist");
      const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
      pdfjs.GlobalWorkerOptions.workerSrc = (worker as { default: string }).default;
      const pdf = await pdfjs.getDocument({ data: buf }).promise;
      const out: ExtractedPage[] = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const tc = await page.getTextContent();
        const text = tc.items
          .map((it) => ("str" in it ? it.str : ""))
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();
        out.push({ page: i, text });
      }
      setPages(out);
      setFileName(label);
      if (out.every((p) => !p.text)) {
        setError(
          "No embedded text was extractable from this PDF. It may be a scanned-image PDF (needs OCR) or protected. The original at COA remains authoritative.",
        );
      }
    } catch (e) {
      setError(
        e instanceof Error
          ? `Could not read this PDF (${e.message}). Try the original file from COA instead.`
          : "Could not read this PDF.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!/\.pdf$/i.test(f.name) && f.type !== "application/pdf") {
      setError("Please choose a PDF file (e.g. a COA Annual Audit Report volume).");
      return;
    }
    await extractFromBuffer(await f.arrayBuffer(), f.name);
  }

  async function onUrlSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    setUrlError(null);
    if (!/^https?:\/\//i.test(url.trim())) {
      setUrlError("Enter a full http(s) URL to a PDF.");
      return;
    }
    try {
      const res = await fetch(url.trim());
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = await res.arrayBuffer();
      await extractFromBuffer(buf, url.trim());
    } catch {
      setUrlError(
        "This PDF could not be fetched from your browser (COA blocks automated fetches / CORS). Download it from the official COA repository, then open the file here instead.",
      );
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="COA PDF Reader"
        title="Read a COA report PDF in your browser"
        description="COA publishes its reports as PDFs with no browser API. Open the official volume at COA, download it, then open the file here — PDF.js extracts the text entirely on this device. Nothing is uploaded, stored, or sent anywhere."
      >
        <a
          href={coaLinks.annualAuditReports}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white"
        >
          <BookOpen className="h-4 w-4" /> Get PDFs at COA
        </a>
      </PageHeader>

      <div className="grid gap-5 xl:grid-cols-5">
        <Card className="xl:col-span-2">
          <CardHeader title="1 · Open a PDF file" sub="Processed locally in this tab only" />
          <div className="space-y-4 p-5">
            <label className="flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
              <Upload className="h-8 w-8 text-slate-400" />
              <span className="mt-2 text-sm font-bold text-navy">
                {loading ? "Extracting text…" : "Choose a COA PDF from this device"}
              </span>
              <span className="mt-1 text-xs text-slate-400">
                e.g. a Volume I / Volume II Annual Audit Report
              </span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={onFile}
                disabled={loading}
              />
            </label>
            <p className="flex items-start gap-1.5 text-xs leading-relaxed text-slate-400">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              The file never leaves your device. Scanned-image PDFs have no embedded text and cannot
              be read this way (OCR would be needed).
            </p>

            <div className="border-t border-slate-100 pt-4">
              <p className="text-sm font-bold text-navy">…or try a PDF URL</p>
              <form onSubmit={onUrlSubmit} className="mt-2 flex gap-2">
                <label className="relative flex-1">
                  <span className="sr-only">PDF URL</span>
                  <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://…/report.pdf"
                    className={cn(inputCls, "w-full pl-9")}
                  />
                </label>
                <button
                  type="submit"
                  disabled={loading}
                  className="shrink-0 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                >
                  Fetch
                </button>
              </form>
              {urlError && <p className="mt-2 text-xs leading-relaxed text-red-600">{urlError}</p>}
            </div>

            {error && <ErrorState message={error} />}
          </div>
        </Card>

        <div className="space-y-5 xl:col-span-3">
          {pages.length === 0 && !error && (
            <EmptyState
              title="No PDF opened yet"
              message="Open a COA PDF file above to extract its text page by page, then search for observations, recommendations, amounts and opinion wording."
              icon={<FileText className="h-6 w-6" />}
            />
          )}

          {pages.length > 0 && (
            <>
              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-[0_1px_3px_rgba(15,23,42,0.06)]">
                  <p className="tnum font-display text-xl font-extrabold text-navy">
                    {fmtNum(pages.length)}
                  </p>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                    Pages
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-[0_1px_3px_rgba(15,23,42,0.06)]">
                  <p className="tnum font-display text-xl font-extrabold text-navy">
                    {fmtNum(stats.words)}
                  </p>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                    Words extracted
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-[0_1px_3px_rgba(15,23,42,0.06)]">
                  <p className="tnum font-display text-xl font-extrabold text-navy">
                    {fmtNum(stats.chars)}
                  </p>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                    Characters
                  </p>
                </div>
              </div>

              <Card>
                <CardHeader
                  title={`Search within ${fileName}`}
                  sub="Find pages mentioning audit observations, recommendations, amounts…"
                />
                <div className="border-b border-slate-100 p-4">
                  <label className="relative block">
                    <span className="sr-only">Search keywords</span>
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="e.g. disallowance, unliquidated, recommendation…"
                      className={cn(inputCls, "w-full pl-9")}
                    />
                  </label>
                  {keywordHits.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {keywordHits.map((h) => (
                        <button
                          key={h.keyword}
                          type="button"
                          onClick={() => setQuery(h.keyword)}
                          className="tnum rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600"
                        >
                          {h.keyword} · {fmtNum(h.count)} (p.{h.firstPage})
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {query.trim() && (
                  <div className="max-h-[380px] overflow-y-auto scroll-thin">
                    {hits.length === 0 ? (
                      <p className="px-5 py-4 text-sm text-slate-400">
                        No matches for “{query}” in the extracted text.
                      </p>
                    ) : (
                      <ul className="divide-y divide-slate-100">
                        {hits.map((h, i) => (
                          <li key={i} className="px-5 py-3 text-sm leading-relaxed text-slate-600">
                            <span className="mr-2 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-bold text-navy">
                              p.{h.page}
                            </span>
                            {h.snippet}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </Card>

              <Card>
                <CardHeader
                  title="Extracted text by page"
                  sub="Expand a page to read its text. Verify anything important against the original COA PDF."
                />
                <div className="max-h-[560px] overflow-y-auto scroll-thin">
                  {pages.map((p) => (
                    <details key={p.page} className="border-b border-slate-100 last:border-0">
                      <summary className="cursor-pointer px-5 py-3 text-sm font-bold text-navy">
                        Page {p.page}
                        <span className="tnum ml-2 text-xs font-medium text-slate-400">
                          {fmtNum(p.text.length)} chars
                        </span>
                      </summary>
                      <p className="whitespace-pre-wrap px-5 pb-4 text-sm leading-relaxed text-slate-600">
                        {p.text || (
                          <span className="italic text-slate-400">
                            No embedded text on this page (likely scanned image).
                          </span>
                        )}
                      </p>
                    </details>
                  ))}
                </div>
                <div className="border-t border-slate-100 px-5 py-3">
                  <SourceReference
                    label="User-opened COA PDF (local extraction)"
                    meta={coaLinks.annualAuditReports}
                    href={coaLinks.annualAuditReports}
                  />
                </div>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
