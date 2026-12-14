import { Clock, Instagram, Lock, MapPin, MessageCircle, Unlock, Wifi, Youtube } from 'lucide-react';
import type { CafeConfig } from '../types/cafe';
import { buildWhatsAppUrl } from '../utils/bookingHelpers';

interface FooterSectionProps {
  config: CafeConfig;
  ownerDemoMode: boolean;
  onRequestOwnerAction: () => void;
}

export function FooterSection({
  config,
  ownerDemoMode,
  onRequestOwnerAction,
}: FooterSectionProps) {
  const quickWhatsApp = buildWhatsAppUrl(
    config.whatsappNumber,
    `Hi ${config.cafeName}! I have a quick question about slot availability.`
  );

  return (
    <footer
      id="location"
      className="border-t py-14"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: 'var(--bg-surface)',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Summary */}
          <div className="md:col-span-5">
            <p
              className="font-display text-3xl font-extrabold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              {config.cafeName}
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {config.tagline}. Dedicated {config.totalPCs}-rig esports floor and{' '}
              {config.totalConsoles}-booth PS5 VIP lounge in {config.city}.
            </p>

            <div className="mt-5 flex items-center gap-3">
              <a
                href={quickWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-canvas)',
                  color: 'var(--text-primary)',
                }}
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href="#top"
                aria-label="Instagram"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-canvas)',
                  color: 'var(--text-primary)',
                }}
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="#top"
                aria-label="YouTube"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-canvas)',
                  color: 'var(--text-primary)',
                }}
              >
                <Youtube className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Location & Operating Hours */}
          <div className="grid gap-6 sm:grid-cols-2 md:col-span-7">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: 'var(--accent-primary)' }}
                />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    Venue Address
                  </p>
                  <p className="mt-1 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {config.address}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {config.city}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: 'var(--accent-primary)' }}
                />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    Operating Hours
                  </p>
                  <p className="mt-1 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {config.hours}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Wifi
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: 'var(--accent-primary)' }}
                />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    Network Infrastructure
                  </p>
                  <p className="mt-1 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    1 Gbps Dual-ISP Fiber
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Wired Cat6A to every rig · Wi-Fi 6E in VIP Lounge
                  </p>
                </div>
              </div>

              {/* Staff / Owner PIN Login Trigger */}
              <button
                type="button"
                onClick={onRequestOwnerAction}
                className="surface-hover flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left cursor-pointer"
                style={{
                  borderColor: ownerDemoMode ? 'var(--border-strong)' : 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-canvas)',
                }}
              >
                <span className="inline-flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {ownerDemoMode ? (
                    <Unlock className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
                  ) : (
                    <Lock className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
                  )}
                  <span>Staff / Owner Login</span>
                </span>
                <span
                  className="text-xs font-medium"
                  style={{ color: ownerDemoMode ? 'var(--accent-primary)' : 'var(--text-muted)' }}
                >
                  {ownerDemoMode ? 'Unlocked · Click to Lock' : 'PIN Required'}
                </span>
              </button>
            </div>
          </div>
        </div>

        <div
          className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t pt-6 text-xs"
          style={{
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          <span>
            © {new Date().getFullYear()} {config.cafeName}. All rights reserved.
          </span>
          <span>White-label Gaming Cafe & Esports Lounge Template</span>
        </div>
      </div>
    </footer>
  );
}
