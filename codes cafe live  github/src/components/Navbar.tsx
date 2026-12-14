import { Check, ChevronDown, Menu, Palette, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { THEME_OPTIONS } from '../data/cafeData';
import type { CafeConfig, ThemeKey } from '../types/cafe';

interface NavbarProps {
  config: CafeConfig;
  activeTheme: ThemeKey;
  onChangeTheme: (theme: ThemeKey) => void;
  onCheckAvailability: () => void;
}

const NAV_LINKS = [
  { href: '#zones', label: 'Rigs & Zones' },
  { href: '#seat-selector', label: 'Seat Selector' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#tournaments', label: 'Tournaments' },
  { href: '#menu', label: 'Cafe Menu' },
  { href: '#gallery', label: 'Gallery & Reviews' },
];

export function Navbar({
  config,
  activeTheme,
  onChangeTheme,
  onCheckAvailability,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentTheme = THEME_OPTIONS.find((t) => t.key === activeTheme) ?? THEME_OPTIONS[0];

  useEffect(() => {
    if (!themeDropdownOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setThemeDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setThemeDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [themeDropdownOpen]);

  const handleAvailabilityClick = () => {
    setMobileOpen(false);
    setThemeDropdownOpen(false);
    onCheckAvailability();
  };

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'var(--bg-glass)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-2xl font-extrabold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4"
          style={{ color: 'var(--text-primary)', outlineColor: 'var(--accent-primary)' }}
        >
          {config.cafeName}
        </a>

        {/* Zone 2: Clean single-line navigation links on desktop */}
        <nav className="hidden items-center gap-5 xl:gap-6 lg:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 hover:underline underline-offset-8 focus-visible:outline-2 focus-visible:outline-offset-4"
              style={{ color: 'var(--text-secondary)', outlineColor: 'var(--accent-primary)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--text-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--text-secondary)';
              }}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Desktop Theme Dropdown + Check Availability CTA + Mobile Drawer Trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Desktop Theme Switcher Dropdown */}
          <div ref={dropdownRef} className="relative hidden md:flex">
            <button
              type="button"
              onClick={() => setThemeDropdownOpen((prev) => !prev)}
              aria-expanded={themeDropdownOpen}
              aria-haspopup="listbox"
              aria-label="Switch visual theme"
              className="surface-hover inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                borderColor: themeDropdownOpen
                  ? 'var(--border-strong)'
                  : 'var(--border-subtle)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            >
              <Palette className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
              <span>{currentTheme.shortLabel}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  themeDropdownOpen ? 'rotate-180' : ''
                }`}
                style={{ color: 'var(--text-muted)' }}
              />
            </button>

            {themeDropdownOpen && (
              <div
                role="listbox"
                aria-label="Select theme"
                className="absolute right-0 top-full mt-2 w-60 rounded-xl border p-2 shadow-2xl backdrop-blur-md"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                }}
              >
                <p
                  className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Color Theme
                </p>
                <div className="mt-1 space-y-1">
                  {THEME_OPTIONS.map((theme) => {
                    const isSelected = theme.key === activeTheme;
                    return (
                      <button
                        key={theme.key}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          onChangeTheme(theme.key);
                          setThemeDropdownOpen(false);
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs cursor-pointer transition-colors"
                        style={{
                          backgroundColor: isSelected ? 'var(--bg-elevated)' : 'transparent',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <span className="flex items-center gap-0.5" aria-hidden="true">
                            {theme.swatches.map((hex) => (
                              <span
                                key={hex}
                                className="h-2.5 w-2.5 rounded-full border border-black/20"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </span>
                          <div>
                            <p className="font-semibold leading-tight">{theme.label}</p>
                            <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                              {theme.subtitle}
                            </p>
                          </div>
                        </div>
                        {isSelected && (
                          <Check
                            className="h-3.5 w-3.5 shrink-0"
                            style={{ color: 'var(--accent-primary)' }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleAvailabilityClick}
            className="btn-glow hidden sm:inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-primary-contrast)',
              outlineColor: 'var(--accent-primary)',
            }}
          >
            Check Availability
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border lg:hidden cursor-pointer"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
              backgroundColor: 'var(--bg-surface)',
            }}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile / Tablet Navigation Drawer */}
      {mobileOpen && (
        <div
          className="border-t px-4 py-4 lg:hidden"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <nav className="flex flex-col gap-1.5" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium transition-colors"
                style={{ color: 'var(--text-primary)' }}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Mobile Theme Switcher inside Drawer (hidden on md+ where navbar dropdown lives) */}
          <div
            className="mt-4 border-t pt-4 md:hidden"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <p
              className="px-1 text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              Color Theme
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {THEME_OPTIONS.map((theme) => {
                const isSelected = theme.key === activeTheme;
                return (
                  <button
                    key={theme.key}
                    type="button"
                    onClick={() => onChangeTheme(theme.key)}
                    className="flex items-center justify-between rounded-lg border px-2.5 py-2 text-left text-xs cursor-pointer"
                    style={{
                      borderColor: isSelected
                        ? 'var(--accent-primary)'
                        : 'var(--border-subtle)',
                      backgroundColor: isSelected ? 'var(--bg-elevated)' : 'var(--bg-canvas)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <span className="font-semibold truncate">{theme.shortLabel}</span>
                    <span className="flex items-center gap-0.5 shrink-0" aria-hidden="true">
                      {theme.swatches.slice(0, 2).map((hex) => (
                        <span
                          key={hex}
                          className="h-2.5 w-2.5 rounded-full border border-black/20"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleAvailabilityClick}
            className="mt-4 inline-flex w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer sm:hidden"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-primary-contrast)',
            }}
          >
            Check Availability
          </button>
        </div>
      )}
    </header>
  );
}
