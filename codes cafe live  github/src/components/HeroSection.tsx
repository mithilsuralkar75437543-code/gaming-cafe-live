import { ArrowRight, Cpu } from 'lucide-react';
import { useState } from 'react';
import { HARDWARE_HIGHLIGHTS, VENUE_IMAGES } from '../data/cafeData';
import type { CafeConfig } from '../types/cafe';

interface HeroSectionProps {
  config: CafeConfig;
}

export function HeroSection({ config }: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="top" className="relative overflow-hidden pt-10 pb-14 sm:pt-14 sm:pb-20">
      {/* Subtle architectural accent radial wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-96 w-[760px] -translate-x-1/2 rounded-full blur-3xl opacity-30"
        style={{
          background:
            'radial-gradient(circle, var(--accent-glow) 0%, var(--accent-secondary-glow) 50%, transparent 75%)',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left column: Value Proposition & Primary CTA */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <div
              className="mb-4 flex flex-wrap items-center gap-2 text-xs font-medium tracking-wider uppercase"
              style={{ color: 'var(--accent-primary)' }}
            >
              <span>{config.tagline}</span>
              <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>
                ·
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>{config.city}</span>
            </div>

            <h1
              className="font-display text-balance font-extrabold tracking-tight"
              style={{
                fontSize: 'clamp(2.5rem, 4.6vw, 4.1rem)',
                lineHeight: 1.02,
                color: 'var(--text-primary)',
              }}
            >
              Zero frame drops. Built for competitive squads and late-night grinds.
            </h1>

            <p
              className="mt-5 max-w-xl text-base leading-relaxed sm:text-lg"
              style={{ color: 'var(--text-secondary)' }}
            >
              Step into {config.totalPCs} tournament-grade RTX gaming rigs and{' '}
              {config.totalConsoles} private PS5 VIP booths powered by 1 Gbps fiber. Pick your
              exact seats on the floor map and confirm directly with the desk on WhatsApp.
            </p>

            {/* Primary & Secondary Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#seat-selector"
                className="btn-glow inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-contrast)',
                  outlineColor: 'var(--accent-primary)',
                }}
              >
                <span>Check Seat Availability</span>
                <ArrowRight className="h-4 w-4" />
              </a>

              <a
                href="#pricing"
                className="surface-hover inline-flex items-center justify-center rounded-lg border px-5 py-3 text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  outlineColor: 'var(--accent-primary)',
                }}
              >
                View Hourly Passes
              </a>
            </div>

            {/* Clean unboxed venue quick facts */}
            <div
              className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-5 text-xs sm:text-sm"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <span className="font-mono-tabular">
                PCs from {config.currency}
                {config.pricing.pcHourly}/hr
              </span>
              <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>
                ·
              </span>
              <span className="font-mono-tabular">
                PS5 VIP {config.currency}
                {config.pricing.consoleHourly}/hr
              </span>
              <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>
                ·
              </span>
              <span>{config.hours}</span>
            </div>
          </div>

          {/* Right column: 16:9 Architectural Arena Visual */}
          <div className="lg:col-span-6">
            <div
              className="relative h-full min-h-[260px] overflow-hidden rounded-xl border sm:min-h-[340px]"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-surface)',
              }}
            >
              {!imgError ? (
                <img
                  src={VENUE_IMAGES.heroArena}
                  alt={`${config.cafeName} competitive esports PC arena interior`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover lg:h-full"
                />
              ) : (
                <div
                  className="flex h-full min-h-[300px] flex-col items-center justify-center gap-3 p-8 text-center"
                  style={{
                    background:
                      'linear-gradient(135deg, var(--bg-surface) 0%, var(--bg-elevated) 100%)',
                  }}
                >
                  <Cpu className="h-10 w-10" style={{ color: 'var(--accent-primary)' }} />
                  <p className="font-display text-2xl font-bold">{config.cafeName}</p>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    {config.totalPCs} High-FPS PCs · {config.totalConsoles} PS5 VIP Stations
                  </p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
              />
              <div className="absolute right-5 bottom-4 left-5 flex flex-wrap items-center justify-between gap-2 text-xs text-white/90">
                <span className="font-medium">
                  {config.totalPCs} Pro PC Rigs · {config.totalConsoles} PS5 VIP Booths
                </span>
                <span className="font-mono-tabular text-white/80">1 Gbps Dual-Fiber LAN</span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column hardware capability strip below hero split */}
        <div
          className="mt-10 grid grid-cols-1 divide-y rounded-xl border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          {HARDWARE_HIGHLIGHTS.map((item) => (
            <div
              key={item.label}
              className="flex flex-col justify-between p-5"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                {item.label}
              </span>
              <span
                className="font-display mt-1.5 text-2xl font-bold tracking-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                {item.value}
              </span>
              <span className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                {item.detail}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
