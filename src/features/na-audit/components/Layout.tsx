import { useEffect, useState, type ReactNode } from "react";
import { Link, Outlet, useLocation } from "../lib/navigation";
import {
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  FileText,
  GitBranch,
  Github,
  Info,
  Languages,
  LayoutDashboard,
  ListChecks,
  Map as MapIcon,
  Menu,
  Scale,
  SearchCheck,
  X,
} from "lucide-react";
import { cn } from "../lib/cn";
import { pingApi } from "../services/api/betterGovApi";

/* Collated navigation: related modules grouped into dropdowns (no hover effects). */
const NAV_GROUPS = [
  {
    label: "Agencies & Data",
    items: [
      {
        to: "/agencies",
        label: "Agencies & LGUs",
        icon: Building2,
        desc: "Profiles, opinions & financials per LGU",
      },
      {
        to: "/reports",
        label: "Audit Reports",
        icon: BookOpen,
        desc: "COA report library by fiscal year",
      },
      {
        to: "/financial-statements",
        label: "Financial Statements",
        icon: BarChart3,
        desc: "Compare LGUs, CY 2002–2025",
      },
      {
        to: "/regions",
        label: "Regions",
        icon: MapIcon,
        desc: "18 regions: trends, tiers & LGU roster",
      },
    ],
  },
  {
    label: "Audit Trail",
    items: [
      {
        to: "/findings",
        label: "Audit Findings",
        icon: SearchCheck,
        desc: "COA observations in their own words",
      },
      {
        to: "/recommendations",
        label: "Recommendation Tracker",
        icon: ListChecks,
        desc: "Naaksyunan na ba? Follow-up status",
      },
      {
        to: "/timeline",
        label: "Accountability Timeline",
        icon: GitBranch,
        desc: "Year-by-year history per agency",
      },
      {
        to: "/pdf-reader",
        label: "COA PDF Reader",
        icon: BookOpen,
        desc: "Open & search a COA PDF locally",
      },
      {
        to: "/opinions",
        label: "Opinion Explorer",
        icon: Scale,
        desc: "Filter LGUs by COA audit opinion",
      },
    ],
  },
];

const NAV_LINKS = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/sources", label: "Sources & Methodology", icon: FileText },
  { to: "/about", label: "About", icon: Info },
];

function isPathActive(pathname: string, to: string): boolean {
  return to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);
}

export function ApiStatusIndicator() {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => {
    const ctrl = new AbortController();
    pingApi(ctrl.signal)
      .then(setOk)
      .catch(() => setOk(false));
    return () => ctrl.abort();
  }, []);
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600">
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          ok === null ? "bg-amber-400" : ok ? "bg-emerald-500" : "bg-red-500",
        )}
      />
      <span className="hidden sm:inline">
        {ok === null
          ? "Checking BetterGov API…"
          : ok
            ? "BetterGov API live"
            : "BetterGov API unreachable — see Sources"}
      </span>
      <span className="sm:hidden">{ok === null ? "Checking…" : ok ? "API live" : "API down"}</span>
    </span>
  );
}

function Brand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      to="/"
      onClick={onNavigate}
      className="flex shrink-0 items-center gap-2.5"
      aria-label="Na-Audit home"
    >
      <img
        src="/logo.svg"
        alt="Na-Audit logo — magnifying-glass mascot seal with Philippine sun"
        className="h-10 w-10 rounded-full ring-1 ring-slate-200 sm:h-11 sm:w-11"
      />
      <span className="leading-tight">
        <span className="font-display block text-[17px] font-extrabold leading-none text-navy sm:text-lg">
          Na<span className="text-gold">-</span>Audit
        </span>
        <span className="mt-0.5 hidden text-[10px] font-semibold italic tracking-wide text-slate-400 min-[420px]:block">
          “Na-audit na. Naaksyunan na ba?”
        </span>
      </span>
    </Link>
  );
}

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
    setOpenGroup(null);
  }, [location.pathname]);

  useEffect(() => {
    if (!openGroup) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenGroup(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openGroup]);

  return (
    <div className="min-h-screen bg-paper">
      {/* Top navigation (BetterGov-style): full-width content, big tap targets */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 shadow-[0_1px_0_rgba(15,23,42,0.03)] backdrop-blur print:hidden">
        <span
          className="block h-[3px] bg-gradient-to-r from-navy via-brand to-gold"
          aria-hidden="true"
        />
        <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-2.5 sm:px-6">
          <Brand />
          <p className="ml-2 hidden items-center gap-1.5 text-xs text-slate-500 2xl:flex">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Frontend-only · No database · Every record traces to COA via BetterGov.ph
          </p>
          <div className="ml-auto flex items-center gap-2">
            <ApiStatusIndicator />
            <button
              onClick={() => setOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-3.5 py-2.5 text-sm font-semibold text-white md:hidden"
              aria-expanded={open}
              aria-label={open ? "Close navigation" : "Open navigation"}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              <span className="hidden min-[420px]:inline">Menu</span>
              <ChevronDown
                className={cn(
                  "hidden h-4 w-4 transition-transform min-[420px]:block",
                  open && "rotate-180",
                )}
              />
            </button>
          </div>
        </div>

        {/* Desktop / laptop horizontal nav — collated groups open as click dropdowns (no hover effects) */}
        <nav className="hidden border-t border-slate-100 md:block" aria-label="Primary">
          <div className="relative mx-auto flex max-w-[1440px] items-stretch gap-1 px-4 sm:px-6">
            {/* Overview */}
            <Link
              to="/"
              aria-current={isPathActive(location.pathname, "/") ? "page" : undefined}
              className={cn(
                "relative flex shrink-0 items-center gap-2 px-2.5 py-3 text-xs font-semibold lg:px-3.5 lg:text-[13px]",
                isPathActive(location.pathname, "/") ? "text-navy" : "text-slate-500",
              )}
            >
              <LayoutDashboard
                className={cn(
                  "h-4 w-4",
                  isPathActive(location.pathname, "/") ? "text-brand" : "text-slate-400",
                )}
              />
              Overview
              {isPathActive(location.pathname, "/") && (
                <span className="absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-gold" />
              )}
            </Link>

            {/* Collated dropdown groups */}
            {NAV_GROUPS.map((group) => {
              const groupActive = group.items.some((i) => isPathActive(location.pathname, i.to));
              const expanded = openGroup === group.label;
              return (
                <div key={group.label} className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => setOpenGroup(expanded ? null : group.label)}
                    aria-expanded={expanded}
                    aria-haspopup="menu"
                    className={cn(
                      "relative flex h-full cursor-pointer items-center gap-2 px-2.5 py-3 text-xs font-semibold lg:px-3.5 lg:text-[13px]",
                      groupActive || expanded ? "text-navy" : "text-slate-500",
                    )}
                  >
                    {group.label}
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 text-slate-400 transition-transform",
                        expanded && "rotate-180",
                      )}
                    />
                    {groupActive && (
                      <span className="absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-gold" />
                    )}
                  </button>

                  {expanded && (
                    <>
                      <button
                        type="button"
                        aria-label={`Close ${group.label} menu`}
                        className="fixed inset-0 z-10 cursor-default"
                        onClick={() => setOpenGroup(null)}
                      />
                      <div
                        role="menu"
                        className="absolute left-0 top-full z-20 mt-0 w-[340px] rounded-b-2xl rounded-tr-2xl border border-slate-200 bg-white p-2 shadow-[0_16px_40px_rgba(15,23,42,0.14)]"
                      >
                        {group.items.map(({ to, label, icon: Icon, desc }) => {
                          const active = isPathActive(location.pathname, to);
                          return (
                            <Link
                              key={to}
                              to={to}
                              role="menuitem"
                              aria-current={active ? "page" : undefined}
                              className={cn(
                                "flex items-start gap-3 rounded-xl px-3 py-2.5",
                                active ? "bg-slate-50" : "",
                              )}
                            >
                              <span
                                className={cn(
                                  "mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg",
                                  active ? "bg-navy text-gold" : "bg-slate-100 text-slate-500",
                                )}
                              >
                                <Icon className="h-4 w-4" />
                              </span>
                              <span>
                                <span
                                  className={cn(
                                    "block text-sm font-bold",
                                    active ? "text-navy" : "text-slate-700",
                                  )}
                                >
                                  {label}
                                  {active && (
                                    <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-gold align-middle" />
                                  )}
                                </span>
                                <span className="mt-0.5 block text-xs leading-snug text-slate-400">
                                  {desc}
                                </span>
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              );
            })}

            {/* Sources & About */}
            {NAV_LINKS.filter((l) => l.to !== "/").map(({ to, label, icon: Icon }) => {
              const isActive = isPathActive(location.pathname, to);
              return (
                <Link
                  key={to}
                  to={to}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative flex shrink-0 items-center gap-2 px-2.5 py-3 text-xs font-semibold lg:px-3.5 lg:text-[13px]",
                    isActive ? "text-navy" : "text-slate-500",
                  )}
                >
                  <Icon className={cn("h-4 w-4", isActive ? "text-brand" : "text-slate-400")} />
                  {label}
                  {isActive && (
                    <span className="absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-gold" />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Mobile / tablet menu panel — same collated groups, big tap targets */}
        {open && (
          <nav className="border-t border-slate-100 bg-white md:hidden" aria-label="Primary mobile">
            <div className="mx-auto max-w-[1440px] px-4 py-3 sm:px-6">
              {(() => {
                const overview = NAV_LINKS[0];
                const active = isPathActive(location.pathname, overview.to);
                return (
                  <Link
                    to={overview.to}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-4 py-3.5 text-[15px] font-semibold",
                      active ? "bg-navy text-white" : "bg-slate-50 text-slate-700",
                    )}
                  >
                    <LayoutDashboard className="h-5 w-5 shrink-0 text-gold" />
                    {overview.label}
                  </Link>
                );
              })()}

              {NAV_GROUPS.map((group) => (
                <div key={group.label} className="mt-4">
                  <p className="px-4 pb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                    {group.label}
                  </p>
                  <div className="grid gap-1 sm:grid-cols-2">
                    {group.items.map(({ to, label, icon: Icon }) => {
                      const active = isPathActive(location.pathname, to);
                      return (
                        <Link
                          key={to}
                          to={to}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setOpen(false)}
                          className={cn(
                            "flex items-center gap-3 rounded-xl px-4 py-3.5 text-[15px] font-semibold",
                            active ? "bg-navy text-white" : "bg-slate-50 text-slate-700",
                          )}
                        >
                          <Icon className="h-5 w-5 shrink-0 text-gold" />
                          {label}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div className="mt-4 grid gap-1 sm:grid-cols-2">
                {NAV_LINKS.filter((l) => l.to !== "/").map(({ to, label, icon: Icon }) => {
                  const active = isPathActive(location.pathname, to);
                  return (
                    <Link
                      key={to}
                      to={to}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-4 py-3.5 text-[15px] font-semibold",
                        active ? "bg-navy text-white" : "bg-slate-50 text-slate-700",
                      )}
                    >
                      <Icon className="h-5 w-5 shrink-0 text-gold" />
                      {label}
                    </Link>
                  );
                })}
              </div>
            </div>
            <div className="border-t border-slate-100 px-4 py-3 sm:px-6">
              <p className="flex items-center gap-1.5 text-xs font-bold text-navy">
                <Scale className="h-3.5 w-3.5 text-gold" /> Independent portal
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                Na-Audit is not COA and does not conduct official audits. Every record links to its
                original government source.
              </p>
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white print:hidden">
        <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-md">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo.svg"
                  alt="Na-Audit logo"
                  className="h-10 w-10 rounded-full ring-1 ring-slate-200"
                />
                <p className="font-display text-base font-extrabold text-navy">
                  Na<span className="text-gold">-</span>Audit
                </p>
              </div>
              <p className="mt-1 text-xs font-semibold italic text-slate-600">
                “Na-audit na. Naaksyunan na ba?”
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Follow the Findings. Track the Actions. Measure Accountability. An independent
                civic-tech interface over publicly available Commission on Audit (COA) reports,
                served browser-side through the BetterGov.ph API. Na-Audit is not an official COA
                system.
              </p>
            </div>
            <div className="flex gap-10 text-xs">
              <div>
                <p className="font-bold uppercase tracking-wider text-slate-400">
                  Official sources
                </p>
                <ul className="mt-2 space-y-1.5 text-slate-600">
                  <li>
                    <a
                      className="hover:text-brand hover:underline"
                      href="https://www.coa.gov.ph/"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Commission on Audit
                    </a>
                  </li>
                  <li>
                    <a
                      className="hover:text-brand hover:underline"
                      href="https://www.coa.gov.ph/reports/annual-audit-reports/"
                      target="_blank"
                      rel="noreferrer"
                    >
                      COA Annual Audit Reports
                    </a>
                  </li>
                  <li>
                    <a
                      className="hover:text-brand hover:underline"
                      href="https://audits.bettergov.ph/docs"
                      target="_blank"
                      rel="noreferrer"
                    >
                      BetterGov API docs
                    </a>
                  </li>
                  <li>
                    <a
                      className="hover:text-brand hover:underline"
                      href="https://www.dbm.gov.ph/"
                      target="_blank"
                      rel="noreferrer"
                    >
                      DBM
                    </a>
                  </li>
                  <li>
                    <a
                      className="hover:text-brand hover:underline"
                      href="https://www.foi.gov.ph/"
                      target="_blank"
                      rel="noreferrer"
                    >
                      FOI Philippines
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <p className="font-bold uppercase tracking-wider text-slate-400">Platform</p>
                <ul className="mt-2 space-y-1.5 text-slate-600">
                  <li>
                    <Link className="hover:text-brand hover:underline" to="/sources">
                      Sources &amp; Methodology
                    </Link>
                  </li>
                  <li>
                    <Link className="hover:text-brand hover:underline" to="/about">
                      About &amp; limitations
                    </Link>
                  </li>
                  <li>
                    <Link className="hover:text-brand hover:underline" to="/findings">
                      Findings registry
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <p className="mt-6 border-t border-slate-100 pt-4 text-[11px] text-slate-400">
            Data: COA Annual Financial Reports (CY 2002–2025) via BetterGov.ph API · Opinions &amp;
            itemised findings CY 2017–2025 · Financial figures in exact Philippine pesos. Mistakes
            are possible in any republication — always verify against the original COA volume.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <a
              href="https://github.com/torralbaronnel-source/na-audit"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-navy"
            >
              <Github className="h-4 w-4" />
              torralbaronnel-source/na-audit
            </a>
            <p className="text-xs text-slate-500">
              Maintained by{" "}
              <a
                href="https://github.com/torralbaronnel-source"
                target="_blank"
                rel="noreferrer"
                className="font-bold text-brand hover:underline"
              >
                torralbaronnel
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function ChartShell({ children }: { children: ReactNode }) {
  return <div className="h-[320px] w-full px-2 py-3">{children}</div>;
}
