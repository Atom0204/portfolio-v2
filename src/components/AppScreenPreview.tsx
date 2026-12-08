import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  RefreshCw,
  Search,
  ServerCrash,
  ShieldCheck,
} from 'lucide-react';
import { PORTFOLIO_DATA, type ServiceEndpointRow } from '../data/portfolio';

type ScreenState = 'live' | 'loading' | 'empty' | 'error';

interface AppScreenPreviewProps {
  onBackToPortfolio?: () => void;
}

const REFERENCE_WIDTH = 1440;
const REFERENCE_HEIGHT = 900;

/**
 * One App Screen: Multi-Service API & Edge Pipeline Monitor (1440x900 desktop screen)
 * scaled smoothly to fit the active browser viewport with one primary action and
 * explicit live, loading, empty, and error fallback states.
 */
export function AppScreenPreview({ onBackToPortfolio }: AppScreenPreviewProps) {
  const { appConsole, profile } = PORTFOLIO_DATA;
  const stageRef = useRef<HTMLDivElement | null>(null);
  const probeTimerRef = useRef<number | null>(null);

  const [scale, setScale] = useState(1);
  const [screenState, setScreenState] = useState<ScreenState>('live');
  const [searchQuery, setSearchQuery] = useState('');
  const [systemFilter, setSystemFilter] = useState<string>('All');
  const [rows, setRows] = useState<ServiceEndpointRow[]>(appConsole.endpoints);
  const [selectedId, setSelectedId] = useState<string>(appConsole.endpoints[0].id);
  const [probeCount, setProbeCount] = useState(14);

  // Scale the 1440x900 desktop app frame so the entire screen fits in the browser window
  useEffect(() => {
    const updateScale = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const padX = vw < 640 ? 16 : 48;
      const padY = vw < 640 ? 24 : 56;
      const nextScale = Math.min(
        1,
        (vw - padX) / REFERENCE_WIDTH,
        (vh - padY) / REFERENCE_HEIGHT
      );
      setScale(Math.max(0.24, nextScale));
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    return () => {
      window.removeEventListener('resize', updateScale);
      if (probeTimerRef.current !== null) {
        window.clearTimeout(probeTimerRef.current);
      }
    };
  }, []);

  const filteredRows = useMemo(() => {
    if (screenState === 'empty') return [];
    return rows.filter((row) => {
      const matchesSystem = systemFilter === 'All' || row.ownerSystem === systemFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        row.service.toLowerCase().includes(q) ||
        row.route.toLowerCase().includes(q) ||
        row.ownerSystem.toLowerCase().includes(q);
      return matchesSystem && matchesQuery;
    });
  }, [rows, screenState, systemFilter, searchQuery]);

  const effectiveState: ScreenState =
    screenState === 'live' && filteredRows.length === 0 ? 'empty' : screenState;

  const selectedRow =
    rows.find((row) => row.id === selectedId) ?? filteredRows[0] ?? rows[0];

  const handleRunProbe = () => {
    if (probeTimerRef.current !== null) {
      window.clearTimeout(probeTimerRef.current);
    }
    setScreenState('loading');

    probeTimerRef.current = window.setTimeout(() => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const ss = String(now.getSeconds()).padStart(2, '0');
      const stamp = `2026-12-08 ${hh}:${mm}:${ss} IST`;

      setRows((prev) =>
        prev.map((row, idx) => {
          const jitter = ((probeCount + idx * 7) % 19) - 9;
          const baseLatency = appConsole.endpoints[idx].p95Ms;
          return {
            ...row,
            p95Ms: Math.max(24, baseLatency + jitter),
            statusCode: 200,
            fallbackActive: false,
            lastChecked: stamp,
          };
        })
      );
      setProbeCount((c) => c + 1);
      setScreenState('live');
    }, 680);
  };

  const triggerSimulatedError = () => {
    if (probeTimerRef.current !== null) {
      window.clearTimeout(probeTimerRef.current);
    }
    setRows((prev) =>
      prev.map((row) =>
        row.id === 'ep-nutrivision'
          ? {
              ...row,
              statusCode: 503,
              p95Ms: 492,
              fallbackActive: true,
              lastChecked: '2026-12-08 22:34 IST',
            }
          : row
      )
    );
    setSelectedId('ep-nutrivision');
    setScreenState('error');
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSystemFilter('All');
    setRows(appConsole.endpoints);
    setScreenState('live');
  };

  const systems = ['All', 'SAHYATRI', 'Nutri-Vision', 'DigiFlute', 'Math Solver'];

  return (
    <div
      ref={stageRef}
      className="flex h-screen w-screen items-center justify-center overflow-hidden bg-[#ECEBE6] p-2 sm:p-6"
    >
      {/* Sized layout wrapper prevents the unscaled 1440x900 box from expanding short viewports */}
      <div
        style={{
          width: REFERENCE_WIDTH * scale,
          height: REFERENCE_HEIGHT * scale,
        }}
        className="relative shrink-0"
      >
        {/* Scaled 1440x900 Desktop App Frame */}
        <div
          style={{
            width: REFERENCE_WIDTH,
            height: REFERENCE_HEIGHT,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
          className="overflow-hidden rounded-[24px] border border-[rgba(15,15,15,0.14)] bg-[var(--color-paper)] text-[var(--color-ink)] shadow-[0_36px_90px_-32px_rgba(15,15,15,0.28)]"
        >
        <div className="flex h-full flex-col">
          {/* App Top Bar */}
          <header className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-paper)] px-8 py-5">
            <div className="flex items-center gap-4">
              {onBackToPortfolio ? (
                <button
                  type="button"
                  onClick={onBackToPortfolio}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2 text-xs font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-pill)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Portfolio</span>
                </button>
              ) : (
                <a
                  href="?"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2 text-xs font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-pill)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Portfolio</span>
                </a>
              )}

              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono-label text-xs font-medium text-[var(--color-muted)]">
                    {profile.brand} // OPS CONSOLE
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-pill)] px-2.5 py-0.5 font-mono-label text-[11px] font-medium text-[var(--color-ink)]">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor:
                          effectiveState === 'error' ? '#B91C1C' : 'var(--color-accent)',
                      }}
                    />
                    {effectiveState === 'error'
                      ? 'FALLBACK ACTIVE'
                      : effectiveState === 'loading'
                        ? 'PROBING...'
                        : 'SYSTEMS NOMINAL'}
                  </span>
                </div>
                <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-[var(--color-ink)]">
                  {appConsole.title}
                </h1>
              </div>
            </div>

            {/* State Switcher + Single Primary Action */}
            <div className="flex items-center gap-4">
              <div
                className="flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] p-1"
                role="group"
                aria-label="Inspect screen states"
              >
                {(['live', 'loading', 'empty', 'error'] as ScreenState[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={effectiveState === mode}
                      onClick={() => {
                        if (mode === 'error') {
                          triggerSimulatedError();
                        } else if (mode === 'loading') {
                          setScreenState('loading');
                        } else if (mode === 'empty') {
                          setScreenState('empty');
                        } else {
                          resetFilters();
                        }
                      }}
                    className={`cursor-pointer rounded-full px-3 py-1.5 font-mono-label text-[11px] font-medium uppercase transition-colors ${
                      effectiveState === mode
                        ? 'bg-[var(--color-paper)] text-[var(--color-ink)] shadow-xs'
                        : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              {/* Primary Action */}
              <button
                type="button"
                onClick={handleRunProbe}
                disabled={effectiveState === 'loading'}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--color-ink)] px-5 py-2.5 text-xs font-medium text-[var(--color-paper)] shadow-[0_10px_24px_-12px_rgba(15,15,15,0.45)] transition-transform hover:-translate-y-0.5 hover:bg-[#2E2E2B] disabled:cursor-wait disabled:opacity-75"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${effectiveState === 'loading' ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>
                  {effectiveState === 'loading' ? 'Probing endpoints...' : 'Run Health Probe'}
                </span>
              </button>
            </div>
          </header>

          {/* Main Workspace Grid */}
          <div className="grid flex-1 grid-cols-12 gap-6 overflow-hidden bg-[var(--color-surface)] p-8">
            {/* Left 8 Columns: Filter Bar + Endpoint Telemetry Table */}
            <div className="col-span-8 flex flex-col gap-5 overflow-hidden">
              {/* Top KPI Strip */}
              <div className="grid grid-cols-4 gap-4">
                {[
                  {
                    label: 'ACTIVE PROBES',
                    value: `#${probeCount}`,
                    note: '4 production routes',
                  },
                  {
                    label: 'EDGE CV LATENCY',
                    value: `${rows[0].p95Ms} ms`,
                    note: 'SAHYATRI <100ms target',
                  },
                  {
                    label: 'GATEWAY P95',
                    value: `${rows[1].p95Ms} ms`,
                    note: '500+ active users',
                  },
                  {
                    label: 'TENANT SECURITY',
                    value: '20+ RBAC',
                    note: 'OWASP JWT enforced',
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-4"
                  >
                    <span className="font-mono-label text-[10px] font-medium text-[var(--color-muted)]">
                      {kpi.label}
                    </span>
                    <p className="font-display mt-1.5 text-2xl font-bold text-[var(--color-ink)]">
                      {kpi.value}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-ink-soft)]">{kpi.note}</p>
                  </div>
                ))}
              </div>

              {/* Error Fallback Banner */}
              {effectiveState === 'error' && (
                <div
                  role="alert"
                  className="flex items-center justify-between gap-4 rounded-2xl border border-[#B91C1C]/30 bg-[#FEF2F2] px-5 py-3.5 text-[#7F1D1D]"
                >
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="h-5 w-5 shrink-0 text-[#B91C1C]" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-semibold">
                        503 Upstream Timeout — Nutritionix external API exceeded 500ms budget
                      </p>
                      <p className="text-xs text-[#991B1B]">
                        Nutri-Vision hybrid fallback automatically routed query to USDA FoodData
                        Central cache with confidence score 0.91.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRunProbe}
                    className="shrink-0 cursor-pointer rounded-full bg-[#7F1D1D] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#991B1B]"
                  >
                    Retry Probe
                  </button>
                </div>
              )}

              {/* Search + System Filter Row */}
              <div className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] px-4 py-3">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      if (screenState === 'empty') setScreenState('live');
                    }}
                    placeholder="Filter service, /route, or system..."
                    aria-label="Filter service routes"
                    className="w-full rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] py-2 pr-4 pl-9 text-xs text-[var(--color-ink)] placeholder:text-[var(--color-muted)]"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  {systems.map((sys) => (
                    <button
                      key={sys}
                      type="button"
                      aria-pressed={systemFilter === sys}
                      onClick={() => {
                        setSystemFilter(sys);
                        if (screenState === 'empty') setScreenState('live');
                      }}
                      className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                        systemFilter === sys
                          ? 'bg-[var(--color-ink)] text-[var(--color-paper)]'
                          : 'bg-[var(--color-surface)] text-[var(--color-ink-soft)] hover:bg-[var(--color-pill)]'
                      }`}
                    >
                      {sys}
                    </button>
                  ))}
                </div>
              </div>

              {/* Main Endpoint List Container */}
              <div
                aria-busy={effectiveState === 'loading'}
                className="flex-1 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)]"
              >
                <div className="grid grid-cols-12 border-b border-[var(--color-border)] bg-[var(--color-pill)]/55 px-5 py-3 font-mono-label text-[11px] font-medium text-[var(--color-muted)]">
                  <span className="col-span-4">SERVICE &amp; ROUTE</span>
                  <span className="col-span-2">METHOD</span>
                  <span className="col-span-2">P95 LATENCY</span>
                  <span className="col-span-2">BENCHMARK</span>
                  <span className="col-span-2 text-right">STATUS</span>
                </div>

                {effectiveState === 'loading' && (
                  <div className="space-y-3 p-5">
                    {[1, 2, 3, 4].map((skeleton) => (
                      <div
                        key={skeleton}
                        className="flex h-16 animate-pulse items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5"
                      >
                        <div className="space-y-2">
                          <div className="h-3 w-40 rounded bg-[var(--color-pill)]" />
                          <div className="h-2.5 w-56 rounded bg-[var(--color-pill)]" />
                        </div>
                        <div className="h-6 w-20 rounded-full bg-[var(--color-pill)]" />
                      </div>
                    ))}
                  </div>
                )}

                {effectiveState === 'empty' && (
                  <div className="flex h-[320px] flex-col items-center justify-center px-6 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-surface)] text-[var(--color-muted)]">
                      <ServerCrash className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h2 className="font-display mt-4 text-lg font-bold text-[var(--color-ink)]">
                      No service routes match this filter
                    </h2>
                    <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--color-ink-soft)]">
                      Try clearing your search query or switching back to all monitored systems.
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-4 cursor-pointer rounded-full bg-[var(--color-ink)] px-4 py-2 text-xs font-medium text-[var(--color-paper)]"
                    >
                      Reset filters
                    </button>
                  </div>
                )}

                {(effectiveState === 'live' || effectiveState === 'error') && (
                  <div className="divide-y divide-[var(--color-border)]">
                    {filteredRows.map((row) => {
                      const isSelected = selectedRow?.id === row.id;
                      const isDegraded = row.statusCode >= 500;
                      return (
                        <button
                          key={row.id}
                          type="button"
                          onClick={() => setSelectedId(row.id)}
                          className={`grid w-full cursor-pointer grid-cols-12 items-center px-5 py-4 text-left transition-colors ${
                            isSelected
                              ? 'bg-[var(--color-surface)]'
                              : 'bg-[var(--color-paper)] hover:bg-[var(--color-surface)]/60'
                          }`}
                        >
                          <div className="col-span-4 pr-3">
                            <p className="text-sm font-semibold text-[var(--color-ink)]">
                              {row.service}
                            </p>
                            <p className="font-mono-label mt-0.5 text-[11px] text-[var(--color-muted)]">
                              {row.route}
                            </p>
                          </div>
                          <div className="col-span-2">
                            <span className="font-mono-label rounded-full border border-[var(--color-border)] bg-[var(--color-paper)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-ink)]">
                              {row.method}
                            </span>
                          </div>
                          <div className="col-span-2 font-mono-label text-xs font-medium text-[var(--color-ink)]">
                            {row.p95Ms} ms
                          </div>
                          <div className="col-span-2 text-xs text-[var(--color-ink-soft)]">
                            {row.accuracyOrSla}
                          </div>
                          <div className="col-span-2 flex justify-end">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono-label text-[11px] font-medium ${
                                isDegraded
                                  ? 'bg-[#B91C1C] text-white'
                                  : 'bg-[#227945] text-[#FAFAF8]'
                              }`}
                            >
                              {isDegraded ? '503 FALLBACK' : `${row.statusCode} OK`}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right 4 Columns: Live Route Inspector Panel */}
            <aside className="col-span-4 flex flex-col justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-6">
              {effectiveState === 'empty' ? (
                <div className="flex flex-1 flex-col items-center justify-center text-center">
                  <Activity className="h-6 w-6 text-[var(--color-muted)]" aria-hidden="true" />
                  <p className="font-display mt-3 text-base font-bold text-[var(--color-ink)]">
                    Awaiting route selection
                  </p>
                  <p className="mt-1 max-w-[240px] text-xs leading-relaxed text-[var(--color-ink-soft)]">
                    Reset the route filter to inspect live health payloads and latency budgets.
                  </p>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
                    <span className="font-mono-label text-[11px] font-medium text-[var(--color-muted)]">
                      ROUTE INSPECTOR
                    </span>
                    <Activity className="h-4 w-4 text-[var(--color-ink)]" aria-hidden="true" />
                  </div>

                  <h2 className="font-display mt-5 text-xl font-bold text-[var(--color-ink)]">
                    {selectedRow.service}
                  </h2>
                  <p className="font-mono-label mt-1 text-xs text-[var(--color-muted)]">
                    {selectedRow.method} {selectedRow.route}
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5">
                      <span className="font-mono-label text-[10px] text-[var(--color-muted)]">
                        LAST PROBED
                      </span>
                      <p className="font-mono-label mt-1 text-xs font-medium text-[var(--color-ink)]">
                        {selectedRow.lastChecked}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5">
                      <span className="font-mono-label text-[10px] text-[var(--color-muted)]">
                        P95 RESPONSE
                      </span>
                      <p className="font-mono-label mt-1 text-xs font-medium text-[var(--color-ink)]">
                        {selectedRow.p95Ms} ms
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                    <span className="font-mono-label text-[10px] font-medium text-[var(--color-muted)]">
                      PIPELINE ARCHITECTURE NOTE
                    </span>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--color-ink-soft)]">
                      {selectedRow.notes}
                    </p>
                  </div>

                  {/* Simulated Structured JSON Response */}
                  <div className="mt-5 rounded-xl bg-[#0F0F0F] p-4 text-[#FAFAF8]">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="font-mono-label text-[10px] text-[#B8B8B2]">
                        HEALTH PAYLOAD
                      </span>
                      <span className="font-mono-label text-[10px] text-[#B8B8B2]">
                        application/json
                      </span>
                    </div>
                    <pre className="mt-3 overflow-x-auto font-mono-label text-[11px] leading-relaxed text-[#E4E4DF]">
                      {JSON.stringify(
                        {
                          service: selectedRow.ownerSystem,
                          status: selectedRow.statusCode,
                          p95_ms: selectedRow.p95Ms,
                          fallback: selectedRow.fallbackActive,
                          benchmark: selectedRow.accuracyOrSla,
                        },
                        null,
                        2
                      )}
                    </pre>
                  </div>
                </div>
              )}

              <div className="mt-6 flex items-center justify-between border-t border-[var(--color-border)] pt-4 text-xs text-[var(--color-ink-soft)]">
                <span className="inline-flex items-center gap-1.5">
                  {effectiveState === 'empty' ? (
                    <ServerCrash className="h-4 w-4 text-[var(--color-muted)]" aria-hidden="true" />
                  ) : selectedRow.fallbackActive ? (
                    <ShieldCheck className="h-4 w-4 text-[#B91C1C]" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 text-[#227945]" aria-hidden="true" />
                  )}
                  <span>
                    {effectiveState === 'empty'
                      ? 'No active route matched'
                      : selectedRow.fallbackActive
                        ? 'Fallback handler active'
                        : 'Health check verified'}
                  </span>
                </span>
                <span className="font-mono-label text-[11px] text-[var(--color-muted)]">
                  1440×900 FIT
                </span>
              </div>
            </aside>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
