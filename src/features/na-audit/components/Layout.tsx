import { useEffect, useState, type ReactNode } from 'react';
import { Link, Outlet, useLocation } from '../lib/navigation';
import {
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  FileText,
  GitBranch,
  Info,
  LayoutDashboard,
  ListChecks,
  Menu,
  Scale,
  SearchCheck,
  X,
} from 'lucide-react';
import { cn } from '../lib/cn';
import { pingApi } from '../services/api/betterGovApi';

const NAV = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/agencies', label: 'Agencies & LGUs', icon: Building2 },
  { to: '/reports', label: 'Audit Reports', icon: BookOpen },
  { to: '/findings', label: 'Audit Findings', icon: SearchCheck },
  { to: '/recommendations', label: 'Recommendations', icon: ListChecks },
  { to: '/timeline', label: 'Timeline', icon: GitBranch },
  { to: '/financial-statements', label: 'Financial Statements', icon: BarChart3 },
  { to: '/sources', label: 'Sources & Methodology', icon: FileText },
  { to: '/about', label: 'About', icon: Info },
];

export function ApiStatusIndicator() {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => {
    const ctrl = new AbortController();
    pingApi(ctrl.signal).then(setOk).catch(() => setOk(false));
    return () => ctrl.abort();
  }, []);
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600">
      <span
        className={cn(
          'h-2 w-2 rounded-full',
          ok === null ? 'bg-amber-400' : ok ? 'bg-emerald-500' : 'bg-red-500',
        )}
      />
      <span className="hidden sm:inline">
        {ok === null ? 'Checking BetterGov API…' : ok ? 'BetterGov API live' : 'BetterGov API unreachable — see Sources'}
      </span>
      <span className="sm:hidden">{ok === null ? 'Checking…' : ok ? 'API live' : 'API down'}</span>
    </span>
  );
}

function Brand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link to="/" onClick={onNavigate} className="flex shrink-0 items-center gap-2.5" aria-label="Na-Audit home">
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
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-paper">
      {/* Top navigation (BetterGov-style): full-width content, big tap targets */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 shadow-[0_1px_0_rgba(15,23,42,0.03)] backdrop-blur">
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-navy lg:hidden"
              aria-expanded={open}
              aria-label={open ? 'Close navigation' : 'Open navigation'}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              <span className="hidden min-[420px]:inline">Menu</span>
              <ChevronDown className={cn('hidden h-4 w-4 transition-transform min-[420px]:block', open && 'rotate-180')} />
            </button>
          </div>
        </div>

        {/* Desktop / laptop horizontal nav */}
        <nav className="hidden border-t border-slate-100 lg:block" aria-label="Primary">
          <div className="mx-auto flex max-w-[1440px] items-stretch gap-1 overflow-x-auto px-4 sm:px-6">
            {NAV.map(({ to, label, icon: Icon }) => {
              const isActive = to === '/' ? location.pathname === '/' : location.pathname === to || location.pathname.startsWith(`${to}/`);
              return (
                <Link
                  key={to}
                  to={to}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative flex shrink-0 items-center gap-2 px-3.5 py-3 text-[13px] font-semibold transition-colors',
                    isActive ? 'text-navy' : 'text-slate-500 hover:text-navy',
                  )}
                >
                  <Icon className={cn('h-4 w-4', isActive ? 'text-brand' : 'text-slate-400')} />
                  {label}
                  {isActive && <span className="absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-gold" />}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Mobile / tablet menu panel */}
        {open && (
          <nav className="border-t border-slate-100 bg-white lg:hidden" aria-label="Primary mobile">
            <div className="mx-auto grid max-w-[1440px] gap-1 px-4 py-3 sm:grid-cols-2 sm:px-6">
              {NAV.map(({ to, label, icon: Icon }) => {
                const isActive = to === '/' ? location.pathname === '/' : location.pathname === to || location.pathname.startsWith(`${to}/`);
                return (
                  <Link
                    key={to}
                    to={to}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-4 py-3.5 text-[15px] font-semibold',
                      isActive ? 'bg-navy text-white' : 'bg-slate-50 text-slate-700 hover:bg-slate-100',
                    )}
                  >
                    <Icon className="h-5 w-5 shrink-0 text-gold" />
                    {label}
                  </Link>
                );
              })}
            </div>
            <div className="border-t border-slate-100 px-4 py-3 sm:px-6">
              <p className="flex items-center gap-1.5 text-xs font-bold text-navy">
                <Scale className="h-3.5 w-3.5 text-gold" /> Independent portal
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                Na-Audit is not COA and does not conduct official audits. Every record links to its original
                government source.
              </p>
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-md">
              <div className="flex items-center gap-2.5">
                <img src="/logo.svg" alt="Na-Audit logo" className="h-10 w-10 rounded-full ring-1 ring-slate-200" />
                <p className="font-display text-base font-extrabold text-navy">
                  Na<span className="text-gold">-</span>Audit
                </p>
              </div>
              <p className="mt-1 text-xs font-semibold italic text-slate-600">“Na-audit na. Naaksyunan na ba?”</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Follow the Findings. Track the Actions. Measure Accountability. An independent civic-tech
                interface over publicly available Commission on Audit (COA) reports, served browser-side
                through the BetterGov.ph API. Na-Audit is not an official COA system.
              </p>
            </div>
            <div className="flex gap-10 text-xs">
              <div>
                <p className="font-bold uppercase tracking-wider text-slate-400">Official sources</p>
                <ul className="mt-2 space-y-1.5 text-slate-600">
                  <li><a className="hover:text-brand hover:underline" href="https://www.coa.gov.ph/" target="_blank" rel="noreferrer">Commission on Audit</a></li>
                  <li><a className="hover:text-brand hover:underline" href="https://www.coa.gov.ph/reports/annual-audit-reports/" target="_blank" rel="noreferrer">COA Annual Audit Reports</a></li>
                  <li><a className="hover:text-brand hover:underline" href="https://audits.bettergov.ph/docs" target="_blank" rel="noreferrer">BetterGov API docs</a></li>
                  <li><a className="hover:text-brand hover:underline" href="https://www.dbm.gov.ph/" target="_blank" rel="noreferrer">DBM</a></li>
                  <li><a className="hover:text-brand hover:underline" href="https://www.foi.gov.ph/" target="_blank" rel="noreferrer">FOI Philippines</a></li>
                </ul>
              </div>
              <div>
                <p className="font-bold uppercase tracking-wider text-slate-400">Platform</p>
                <ul className="mt-2 space-y-1.5 text-slate-600">
                  <li><Link className="hover:text-brand hover:underline" to="/sources">Sources &amp; Methodology</Link></li>
                  <li><Link className="hover:text-brand hover:underline" to="/about">About &amp; limitations</Link></li>
                  <li><Link className="hover:text-brand hover:underline" to="/findings">Findings registry</Link></li>
                </ul>
              </div>
            </div>
          </div>
          <p className="mt-6 border-t border-slate-100 pt-4 text-[11px] text-slate-400">
            Data: COA Annual Financial Reports (CY 2002–2025) via BetterGov.ph API · Opinions &amp; itemised
            findings CY 2017–2025 · Financial figures in exact Philippine pesos. Mistakes are possible in
            any republication — always verify against the original COA volume.
          </p>
        </div>
      </footer>
    </div>
  );
}

export function ChartShell({ children }: { children: ReactNode }) {
  return <div className="h-[320px] w-full px-2 py-3">{children}</div>;
}
