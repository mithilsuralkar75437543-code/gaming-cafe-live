import { Gamepad2, Monitor } from 'lucide-react';
import { useState } from 'react';
import {
  CONSOLE_GAMES,
  CONSOLE_SPECS,
  PC_GAMES,
  PC_SPECS,
  VENUE_IMAGES,
} from '../data/cafeData';
import type { CafeConfig, ZoneType } from '../types/cafe';

interface ZonesShowcaseProps {
  config: CafeConfig;
  onSelectZoneForBooking: (zone: ZoneType) => void;
}

export function ZonesShowcase({ config, onSelectZoneForBooking }: ZonesShowcaseProps) {
  const [activeTab, setActiveTab] = useState<ZoneType>('pc');
  const [pcImgErr, setPcImgErr] = useState(false);
  const [consoleImgErr, setConsoleImgErr] = useState(false);

  const isPc = activeTab === 'pc';
  const specs = isPc ? PC_SPECS : CONSOLE_SPECS;
  const games = isPc ? PC_GAMES : CONSOLE_GAMES;

  return (
    <section
      id="zones"
      className="border-t py-16 sm:py-22"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header + Interactive Zone Tabs */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p
              className="text-xs font-semibold tracking-wider uppercase"
              style={{ color: 'var(--accent-primary)' }}
            >
              01. Hardware & Zones
            </p>
            <h2
              className="font-display text-balance mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ color: 'var(--text-primary)' }}
            >
              Tournament-grade rigs and private console booths
            </h2>
          </div>

          <div
            className="flex w-full flex-col rounded-xl border p-1 sm:w-auto sm:flex-row"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
            role="tablist"
            aria-label="Gaming Zones"
          >
            <button
              type="button"
              role="tab"
              aria-selected={isPc}
              onClick={() => setActiveTab('pc')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-center text-sm font-semibold whitespace-normal break-words transition-colors duration-150 cursor-pointer"
              style={{
                backgroundColor: isPc ? 'var(--accent-primary)' : 'transparent',
                color: isPc ? 'var(--accent-primary-contrast)' : 'var(--text-secondary)',
              }}
            >
              <Monitor className="h-4 w-4 shrink-0" />
              <span>Pro PC Arena ({config.totalPCs} Rigs)</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isPc}
              onClick={() => setActiveTab('console')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-center text-sm font-semibold whitespace-normal break-words transition-colors duration-150 cursor-pointer"
              style={{
                backgroundColor: !isPc ? 'var(--accent-primary)' : 'transparent',
                color: !isPc ? 'var(--accent-primary-contrast)' : 'var(--text-secondary)',
              }}
            >
              <Gamepad2 className="h-4 w-4 shrink-0" />
              <span>Console VIP Lounge ({config.totalConsoles} Stations)</span>
            </button>
          </div>
        </div>

        {/* Zone Showcase Content Grid */}
        <div className="mt-10 grid items-stretch gap-8 lg:grid-cols-12">
          {/* Visual Photo Panel */}
          <div className="lg:col-span-5">
            <div
              className="relative h-full min-h-[260px] overflow-hidden rounded-xl border"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-surface)',
              }}
            >
              {isPc ? (
                !pcImgErr ? (
                  <img
                    src={VENUE_IMAGES.proPcArena}
                    alt="Pro PC Arena 240Hz gaming station with mechanical keyboard and wireless mouse"
                    referrerPolicy="no-referrer"
                    onError={() => setPcImgErr(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ZonePhotoFallback
                    title={`Pro PC Arena (${config.totalPCs} Rigs)`}
                    subtitle="RTX 4070 / 4080 · 240Hz IPS"
                    icon="pc"
                  />
                )
              ) : !consoleImgErr ? (
                <img
                  src={VENUE_IMAGES.consoleVip}
                  alt="Console VIP Lounge with 65-inch 4K screen, PlayStation 5, and plush sectional sofa"
                  referrerPolicy="no-referrer"
                  onError={() => setConsoleImgErr(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <ZonePhotoFallback
                  title={`Console VIP Lounge (${config.totalConsoles} Stations)`}
                  subtitle='PS5 · 65" 4K OLED · Couch Co-Op'
                  icon="console"
                />
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
              />
              <div className="absolute right-5 bottom-4 left-5 flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-white/75">
                    {isPc
                      ? `${config.totalPCs} Dedicated Stations`
                      : `${config.totalConsoles} Private Booths`}
                  </p>
                  <p className="font-display text-2xl font-bold text-white">
                    {isPc ? 'Pro PC Arena' : 'Console VIP Lounge'}
                  </p>
                </div>
                <span className="font-mono-tabular text-sm font-semibold text-white">
                  {config.currency}
                  {isPc ? config.pricing.pcHourly : config.pricing.consoleHourly}/hr
                </span>
              </div>
            </div>
          </div>

          {/* Hardware Spec Sheet & Pre-installed Games */}
          <div
            className="flex flex-col justify-between rounded-xl border p-6 sm:p-8 lg:col-span-7"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4">
                <h3
                  className="font-display text-2xl font-bold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {isPc ? 'Standardized Rig Specifications' : 'VIP Booth Hardware & Setup'}
                </h3>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {isPc ? 'Every seat runs identical frames' : 'Up to 4 players per station'}
                </span>
              </div>

              <dl
                className="divide-y border-y"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                {specs.map((row) => (
                  <div
                    key={row.spec}
                    className="grid gap-1 py-3.5 sm:grid-cols-12 sm:gap-4"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <dt
                      className="text-xs font-semibold uppercase tracking-wider sm:col-span-3"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {row.spec}
                    </dt>
                    <dd
                      className="text-sm font-medium sm:col-span-9"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* Pre-installed Game Library (Clean unboxed typographic metadata) */}
              <div className="mt-6">
                <p
                  className="text-xs font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Pre-Installed Game Library (Zero Download Wait)
                </p>
                <p
                  className="mt-2.5 text-sm leading-relaxed"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {games.map((game, index) => (
                    <span key={game}>
                      <span style={{ color: 'var(--text-primary)' }}>{game}</span>
                      {index < games.length - 1 && (
                        <span aria-hidden="true" className="mx-2" style={{ color: 'var(--text-muted)' }}>
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </p>
              </div>
            </div>

            <div
              className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t pt-5"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                {isPc
                  ? 'Bring your own peripherals or use our sanitized esports gear.'
                  : 'Extra DualSense controllers available on request at the desk.'}
              </p>
              <button
                type="button"
                onClick={() => onSelectZoneForBooking(activeTab)}
                className="btn-glow rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-contrast)',
                }}
              >
                Pick {isPc ? 'PC' : 'PS5'} Seat on Map
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ZonePhotoFallback({
  title,
  subtitle,
  icon,
}: {
  title: string;
  subtitle: string;
  icon: 'pc' | 'console';
}) {
  return (
    <div
      className="flex h-full min-h-[280px] flex-col items-center justify-center gap-3 p-8 text-center"
      style={{
        background: 'linear-gradient(135deg, var(--bg-surface) 0%, var(--bg-elevated) 100%)',
      }}
    >
      {icon === 'pc' ? (
        <Monitor className="h-10 w-10" style={{ color: 'var(--accent-primary)' }} />
      ) : (
        <Gamepad2 className="h-10 w-10" style={{ color: 'var(--accent-primary)' }} />
      )}
      <p className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
        {title}
      </p>
      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
        {subtitle}
      </p>
    </div>
  );
}
