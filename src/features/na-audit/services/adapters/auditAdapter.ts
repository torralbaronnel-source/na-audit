/* Client-side adapters: turn BetterGov dossier payloads into normalised
   Na-Audit records. Nothing is invented — fields absent from the source
   (e.g. recommendation implementation status) stay absent / "Not Available". */

import type { AuditFinding, DossierEnvelope, LguDossier, AuditFindingRaw } from "../../types";

export function flattenFindings(env: DossierEnvelope): AuditFinding[] {
  const d = env?.data as LguDossier | undefined;
  // Guards empty-slug / list-envelope responses (no agency loaded yet).
  if (!d?.profile?.slug) return [];
  const slug = d.profile.slug;
  const agencyName = agencyDisplayName(d.profile);
  const out: AuditFinding[] = [];

  for (const op of d.audit_opinions ?? []) {
    (op.findings ?? []).forEach((f: AuditFindingRaw, i: number) => {
      out.push({
        id: `${slug}-${op.fy}-${i}`,
        slug,
        agencyName,
        fy: op.fy,
        category: f.cat,
        text: f.text,
        amount: f.amt,
        page: f.pg,
        sourceFile: op.sourceFile ?? null,
        opinion: op.opinion,
      });
    });
  }
  return out.sort((a, b) => b.fy - a.fy || (b.amount ?? 0) - (a.amount ?? 0));
}

export function agencyDisplayName(p: LguDossier["profile"]): string {
  const base = p.name;
  if (p.type === "province") return `Province of ${base}`;
  if (p.type === "city") return `${base} City`;
  return base;
}

/**
 * Candidate recurrence groups (Module F / E): same agency + same finding
 * category appearing in 2+ fiscal years. Matching is category-level and
 * client-side only; groups are explicitly labelled UNVERIFIED candidates —
 * separate findings are never auto-merged.
 */
export interface RecurrenceGroup {
  slug: string;
  agencyName: string;
  category: string;
  years: number[];
  findings: AuditFinding[];
  totalAmount: number | null;
}

export function findRecurrences(findings: AuditFinding[]): RecurrenceGroup[] {
  const map = new Map<string, AuditFinding[]>();
  for (const f of findings) {
    const key = `${f.slug}::${f.category}`;
    const arr = map.get(key) ?? [];
    arr.push(f);
    map.set(key, arr);
  }
  const groups: RecurrenceGroup[] = [];
  for (const [key, arr] of map) {
    const years = [...new Set(arr.map((f) => f.fy))].sort((a, b) => a - b);
    if (years.length < 2) continue;
    const first = arr[0];
    if (!first) continue;
    const { slug, category } = first;
    const amounts = arr.filter((f) => f.amount != null).map((f) => f.amount as number);
    groups.push({
      slug,
      agencyName: first.agencyName,
      category,
      years,
      findings: [...arr].sort((a, b) => a.fy - b.fy),
      totalAmount: amounts.length ? amounts.reduce((s, v) => s + v, 0) : null,
    });
  }
  return groups.sort((a, b) => b.years.length - a.years.length);
}

export const RECOMMENDATION_NOTE =
  "The BetterGov API publishes COA audit opinions and itemised findings (CY 2017–2025), but implementation status lives in documents: each agency/LGU's AAPSI (Agency Action Plan and Status of Implementation, submitted to COA) and the “Status of Implementation” chapter (Part III) of the next COA Annual Audit Report. Na-Audit points to those official records instead of guessing a status here.";
