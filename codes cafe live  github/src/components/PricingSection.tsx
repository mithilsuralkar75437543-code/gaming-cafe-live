import { ArrowUpRight, Pencil } from 'lucide-react';
import type { CafeConfig, DurationKey, PassPack } from '../types/cafe';

interface PricingSectionProps {
  config: CafeConfig;
  passes: PassPack[];
  selectedDuration: DurationKey;
  ownerDemoMode: boolean;
  onSelectPack: (duration: DurationKey) => void;
  onUpdatePass: (key: DurationKey, patch: Partial<PassPack>) => void;
  onUpdateConsoleHourly: (price: number) => void;
}

export function PricingSection({
  config,
  passes,
  selectedDuration,
  ownerDemoMode,
  onSelectPack,
  onUpdatePass,
  onUpdateConsoleHourly,
}: PricingSectionProps) {
  const { pricing, currency } = config;

  return (
    <section
      id="pricing"
      className="border-t py-16 sm:py-22"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p
              className="text-xs font-semibold tracking-wider uppercase"
              style={{ color: 'var(--accent-primary)' }}
            >
              03. Hourly Passes & Combos
            </p>
            <h2
              className="font-display text-balance mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ color: 'var(--text-primary)' }}
            >
              {ownerDemoMode
                ? 'Edit live session passes & hourly rates'
                : 'Transparent session rates with zero hidden fees'}
            </h2>
          </div>

          {ownerDemoMode ? (
            <div
              className="flex flex-wrap items-center gap-3 rounded-lg border px-3.5 py-2"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
              }}
            >
              <label
                htmlFor="owner-console-hourly"
                className="inline-flex items-center gap-1.5 text-xs font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                <Pencil className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
                <span>PS5 VIP Hourly ({currency}):</span>
              </label>
              <input
                id="owner-console-hourly"
                type="number"
                min={0}
                value={pricing.consoleHourly}
                onChange={(e) => {
                  const val = Math.max(0, Number(e.target.value) || 0);
                  onUpdateConsoleHourly(val);
                }}
                className="font-mono-tabular w-24 rounded-md border px-2.5 py-1 text-sm font-bold outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          ) : (
            <p
              className="font-mono-tabular text-xs sm:text-sm"
              style={{ color: 'var(--text-secondary)' }}
            >
              Console VIP Lounge: {currency}
              {pricing.consoleHourly}/hr per booth (up to 4 players)
            </p>
          )}
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {passes.map((pack) => {
            const isActive = selectedDuration === pack.key;

            if (ownerDemoMode) {
              return (
                <div
                  key={pack.key}
                  className="flex flex-col justify-between gap-4 rounded-xl border p-5"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                  }}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        Editing: {pack.key.toUpperCase()}
                      </span>
                      <label className="inline-flex items-center gap-1.5 text-[11px] cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
                        <input
                          type="checkbox"
                          checked={Boolean(pack.highlight)}
                          onChange={(e) =>
                            onUpdatePass(pack.key, { highlight: e.target.checked })
                          }
                        />
                        <span>Popular</span>
                      </label>
                    </div>

                    <div>
                      <label
                        htmlFor={`pass-name-${pack.key}`}
                        className="block text-[11px] font-semibold uppercase tracking-wider"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        Pass Name
                      </label>
                      <input
                        id={`pass-name-${pack.key}`}
                        type="text"
                        value={pack.name}
                        onChange={(e) => onUpdatePass(pack.key, { name: e.target.value })}
                        className="mt-1 w-full rounded-lg border px-3 py-1.5 text-sm font-semibold outline-none"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`pass-price-${pack.key}`}
                        className="block text-[11px] font-semibold uppercase tracking-wider"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        Price ({currency})
                      </label>
                      <input
                        id={`pass-price-${pack.key}`}
                        type="number"
                        min={0}
                        value={pack.price}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value) || 0);
                          onUpdatePass(pack.key, { price: val });
                        }}
                        className="font-mono-tabular mt-1 w-full rounded-lg border px-3 py-1.5 text-lg font-bold outline-none"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--accent-primary)',
                        }}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`pass-unit-${pack.key}`}
                        className="block text-[11px] font-semibold uppercase tracking-wider"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        Duration / Subtitle
                      </label>
                      <input
                        id={`pass-unit-${pack.key}`}
                        type="text"
                        value={pack.unitText}
                        onChange={(e) => onUpdatePass(pack.key, { unitText: e.target.value })}
                        className="mt-1 w-full rounded-lg border px-3 py-1.5 text-xs outline-none"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`pass-details-${pack.key}`}
                        className="block text-[11px] font-semibold uppercase tracking-wider"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        Included Details (1 per line)
                      </label>
                      <textarea
                        id={`pass-details-${pack.key}`}
                        rows={3}
                        value={pack.details.join('\n')}
                        onChange={(e) =>
                          onUpdatePass(pack.key, {
                            details: e.target.value.split('\n'),
                          })
                        }
                        className="mt-1 w-full rounded-lg border px-3 py-1.5 text-xs leading-relaxed outline-none"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-secondary)',
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={pack.key}
                className="surface-hover flex flex-col justify-between rounded-xl border p-6"
                style={{
                  backgroundColor: pack.highlight ? 'var(--bg-elevated)' : 'var(--bg-surface)',
                  borderColor:
                    pack.highlight || isActive
                      ? 'var(--border-strong)'
                      : 'var(--border-subtle)',
                }}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3
                      className="font-display text-2xl font-bold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {pack.name}
                    </h3>
                    {pack.highlight && (
                      <span
                        className="text-xs font-semibold"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        Popular
                      </span>
                    )}
                  </div>

                  <p className="mt-4 flex items-baseline gap-1">
                    <span
                      className="font-mono-tabular text-4xl font-bold tracking-tight"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {currency}
                      {pack.price}
                    </span>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      / seat
                    </span>
                  </p>
                  <p className="mt-1 text-xs font-medium" style={{ color: 'var(--accent-primary)' }}>
                    {pack.unitText}
                  </p>

                  <ul
                    className="mt-5 space-y-2.5 border-t pt-4 text-xs sm:text-sm"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {pack.details
                      .filter((d) => d.trim().length > 0)
                      .map((detail, idx) => (
                        <li key={`${pack.key}-detail-${idx}`} className="leading-snug">
                          {detail}
                        </li>
                      ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPack(pack.key)}
                  className="mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-4 py-2.5 text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors"
                  style={{
                    backgroundColor: pack.highlight ? 'var(--accent-primary)' : 'var(--bg-canvas)',
                    color: pack.highlight
                      ? 'var(--accent-primary-contrast)'
                      : 'var(--text-primary)',
                    borderColor: pack.highlight
                      ? 'var(--accent-primary)'
                      : 'var(--border-subtle)',
                  }}
                >
                  <span>Select Pack</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
