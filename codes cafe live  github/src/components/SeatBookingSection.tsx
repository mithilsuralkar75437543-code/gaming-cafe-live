import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Gamepad2,
  Lock,
  MessageCircle,
  Monitor,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import { TIME_SLOTS } from '../data/cafeData';
import type {
  BookingDraft,
  CafeConfig,
  DurationKey,
  MenuItem,
  PassPack,
  SeatItem,
  SeatStatus,
  ZoneType,
} from '../types/cafe';
import {
  buildBookingMessage,
  buildWhatsAppUrl,
  copyToClipboard,
  getDurationDisplayLabel,
  getSnackCartBreakdown,
  getUnitPackPrice,
} from '../utils/bookingHelpers';

interface SeatBookingSectionProps {
  config: CafeConfig;
  passes: PassPack[];
  menuItems: MenuItem[];
  seats: SeatItem[];
  draft: BookingDraft;
  ownerDemoMode: boolean;
  onUpdateDraft: (updater: (prev: BookingDraft) => BookingDraft) => void;
  onToggleSeatStatusDemo: (seatId: string) => void;
  onResetDemoSeats: () => void;
  onExitOwnerMode: () => void;
}

const STAFF_REPLY_TEMPLATES = [
  {
    id: 'confirm',
    label: 'Confirm Slot',
    text: '✅ Confirmed! Your rig is reserved. Please arrive 10 mins early.',
  },
  {
    id: 'alt-rig',
    label: 'Offer Identical Rig',
    text: '⚠️ That rig is booked at that time, but we have an identical setup free—want me to hold it?',
  },
  {
    id: 'night-pass',
    label: 'Night Pass Info',
    text: '🌙 All-Night Pass check-in opens at 11:00 PM! Reply with your gamer tags to hold seats.',
  },
];

export function SeatBookingSection({
  config,
  passes,
  menuItems,
  seats,
  draft,
  ownerDemoMode,
  onUpdateDraft,
  onToggleSeatStatusDemo,
  onResetDemoSeats,
  onExitOwnerMode,
}: SeatBookingSectionProps) {
  const [formError, setFormError] = useState<string | null>(null);
  const [seatNotice, setSeatNotice] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedReplyId, setCopiedReplyId] = useState<string | null>(null);

  const pcSeats = seats.filter((s) => s.zone === 'pc');
  const consoleSeats = seats.filter((s) => s.zone === 'console');
  const activeZoneSeats = draft.zone === 'pc' ? pcSeats : consoleSeats;

  const pcFreeCount = pcSeats.filter((s) => s.status === 'available').length;
  const consoleFreeCount = consoleSeats.filter((s) => s.status === 'available').length;
  const availableTotal = seats.filter((s) => s.status === 'available').length;
  const occupiedTotal = seats.filter((s) => s.status === 'occupied').length;
  const maintenanceTotal = seats.filter((s) => s.status === 'maintenance').length;

  const unitPrice = getUnitPackPrice(draft.zone, draft.duration, config, passes);
  const stationCount = Math.max(draft.selectedSeats.length, 1);
  const seatsTotal = unitPrice * stationCount;
  const snackBreakdown = getSnackCartBreakdown(draft.snackCart, menuItems);
  const estimatedTotal = seatsTotal + snackBreakdown.total;

  const formattedMessage = buildBookingMessage(draft, config, passes, menuItems);
  const whatsappUrl = buildWhatsAppUrl(config.whatsappNumber, formattedMessage);
  const isReadyToSend = draft.selectedSeats.length > 0 && draft.gamerTag.trim().length > 0;

  const handleZoneChange = (zone: ZoneType) => {
    setFormError(null);
    setSeatNotice(null);
    onUpdateDraft((prev) => ({
      ...prev,
      zone,
      selectedSeats: [],
    }));
  };

  const handleSeatClick = (seat: SeatItem) => {
    setFormError(null);
    setSeatNotice(null);

    if (ownerDemoMode) {
      onToggleSeatStatusDemo(seat.id);
      return;
    }

    if (seat.status !== 'available') {
      setSeatNotice(
        `${seat.label} is currently marked ${
          seat.status === 'occupied' ? 'Occupied' : 'Under Maintenance'
        }. Pick a Free seat from the floor map.`
      );
      return;
    }

    onUpdateDraft((prev) => {
      const exists = prev.selectedSeats.includes(seat.id);
      const nextSeats = exists
        ? prev.selectedSeats.filter((id) => id !== seat.id)
        : [...prev.selectedSeats, seat.id].sort();
      return { ...prev, selectedSeats: nextSeats };
    });
  };

  const handleWhatsAppClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (draft.selectedSeats.length === 0) {
      e.preventDefault();
      setFormError('Select at least one available seat from the floor map.');
      return;
    }
    if (!draft.gamerTag.trim()) {
      e.preventDefault();
      setFormError('Enter your Name or Gamer Tag so the desk can hold your slot.');
      return;
    }
    setFormError(null);
  };

  const handleCopySummary = async () => {
    const ok = await copyToClipboard(formattedMessage);
    if (ok) {
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2200);
    }
  };

  const handleCopyStaffReply = async (id: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedReplyId(id);
      setTimeout(() => setCopiedReplyId(null), 2000);
    }
  };

  return (
    <section
      id="seat-selector"
      className="border-t py-16 sm:py-22"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p
              className="text-xs font-semibold tracking-wider uppercase"
              style={{ color: 'var(--accent-primary)' }}
            >
              {ownerDemoMode
                ? '02. Staff Floor Management (Owner Mode)'
                : '02. Seat & Slot Inquiry Builder'}
            </p>
            <h2
              className="font-display text-balance mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ color: 'var(--text-primary)' }}
            >
              {ownerDemoMode
                ? 'Live Floor Control & Staff Quick Replies'
                : 'Pick your squad seats and ask on WhatsApp'}
            </h2>
          </div>

          <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
            {ownerDemoMode
              ? 'Click any PC or Console on the floor map to cycle its live status.'
              : 'No advance payment needed — Owner confirms slot on WhatsApp'}
          </p>
        </div>

        {/* Main Floor Map + Right Column (Owner Floor Control OR Gamer Inquiry Form) */}
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
          {/* Left: Interactive Visual Floor Map */}
          <div
            className="rounded-xl border p-5 sm:p-6 lg:col-span-7"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: ownerDemoMode ? 'var(--border-strong)' : 'var(--border-subtle)',
            }}
          >
            {/* Zone Switcher inside Floor Map */}
            <div
              className="flex flex-col justify-between gap-4 border-b pb-5 sm:flex-row sm:items-center"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div
                className="flex w-full flex-col rounded-lg border p-1 sm:inline-flex sm:w-auto sm:flex-row"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                }}
                role="group"
                aria-label="Select floor zone"
              >
                <button
                  type="button"
                  onClick={() => handleZoneChange('pc')}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold whitespace-normal sm:whitespace-nowrap cursor-pointer transition-colors"
                  style={{
                    backgroundColor: draft.zone === 'pc' ? 'var(--accent-primary)' : 'transparent',
                    color:
                      draft.zone === 'pc'
                        ? 'var(--accent-primary-contrast)'
                        : 'var(--text-secondary)',
                  }}
                >
                  <Monitor className="h-3.5 w-3.5 shrink-0" />
                  <span>Pro PC ({pcFreeCount}/{config.totalPCs} Free)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleZoneChange('console')}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold whitespace-normal sm:whitespace-nowrap cursor-pointer transition-colors"
                  style={{
                    backgroundColor:
                      draft.zone === 'console' ? 'var(--accent-primary)' : 'transparent',
                    color:
                      draft.zone === 'console'
                        ? 'var(--accent-primary-contrast)'
                        : 'var(--text-secondary)',
                  }}
                >
                  <Gamepad2 className="h-3.5 w-3.5 shrink-0" />
                  <span>PS5 VIP ({consoleFreeCount}/{config.totalConsoles} Free)</span>
                </button>
              </div>

              {ownerDemoMode ? (
                <button
                  type="button"
                  onClick={onResetDemoSeats}
                  className="inline-flex items-center gap-1.5 self-start rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer sm:self-auto"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-canvas)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Floor</span>
                </button>
              ) : (
                draft.selectedSeats.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onUpdateDraft((prev) => ({ ...prev, selectedSeats: [] }))}
                    className="self-start text-xs font-semibold underline underline-offset-4 cursor-pointer sm:self-auto"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Clear selected ({draft.selectedSeats.length})
                  </button>
                )
              )}
            </div>

            {/* Accessible Floor Legend (Icon + Text + Color) */}
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
              <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                <CheckCircle2 className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
                <span>Free</span>
              </span>
              {!ownerDemoMode && (
                <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                  <Check className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
                  <span>Selected</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                <UserCheck className="h-3.5 w-3.5" style={{ color: 'var(--status-occupied-text)' }} />
                <span>Occupied</span>
              </span>
              <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                <Wrench className="h-3.5 w-3.5" style={{ color: 'var(--status-maint-text)' }} />
                <span>Maintenance</span>
              </span>
              <span className="ml-auto text-xs" style={{ color: 'var(--text-muted)' }}>
                {ownerDemoMode
                  ? 'Click any seat to cycle: Free → Occupied → Maint.'
                  : 'Click multiple seats for squad booking'}
              </span>
            </div>

            {/* Reception / Stage Orientation Strip */}
            <div
              className="mt-5 rounded-lg border py-2 text-center text-xs font-medium tracking-wider uppercase"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-canvas)',
                color: 'var(--text-muted)',
              }}
            >
              {draft.zone === 'pc'
                ? 'Front Desk & Tournament Stage Wall'
                : 'Acoustic Lounge Partition · 65" 4K Screens'}
            </div>

            {/* Floor Grid */}
            <div
              className={`mt-4 grid gap-3 ${
                draft.zone === 'pc'
                  ? 'grid-cols-2 sm:grid-cols-4'
                  : 'grid-cols-1 sm:grid-cols-2'
              }`}
            >
              {activeZoneSeats.map((seat) => {
                const isSelected = !ownerDemoMode && draft.selectedSeats.includes(seat.id);
                return (
                  <SeatTile
                    key={seat.id}
                    seat={seat}
                    isSelected={isSelected}
                    ownerDemoMode={ownerDemoMode}
                    onClick={() => handleSeatClick(seat)}
                  />
                );
              })}
            </div>

            {seatNotice && !ownerDemoMode && (
              <div
                className="mt-4 flex items-start gap-2 rounded-lg border px-3.5 py-2.5 text-xs"
                style={{
                  borderColor: 'var(--status-occupied-border)',
                  backgroundColor: 'var(--status-occupied-bg)',
                  color: 'var(--text-primary)',
                }}
              >
                <ShieldAlert
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: 'var(--status-occupied-text)' }}
                />
                <span>{seatNotice}</span>
              </div>
            )}
          </div>

          {/* Right Column: Separated Owner Control Card OR Gamer Inquiry Builder */}
          {ownerDemoMode ? (
            <div className="flex flex-col gap-5 lg:col-span-5">
              <div
                className="rounded-xl border p-5 sm:p-6"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                }}
              >
                <div
                  className="flex items-start justify-between gap-3 border-b pb-4"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div className="flex items-center gap-2.5">
                    <SlidersHorizontal
                      className="h-5 w-5 shrink-0"
                      style={{ color: 'var(--accent-primary)' }}
                    />
                    <div>
                      <h3
                        className="font-display text-2xl font-bold leading-none"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        Owner Floor Control & Quick Reply
                      </h3>
                      <p className="mt-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        Click any PC or Console on the floor map to cycle its live status.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Live Station Occupancy Summary */}
                <div className="mt-5">
                  <p
                    className="text-xs font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Live Station Occupancy Summary
                  </p>
                  <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                    <div
                      className="rounded-lg border p-3"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        Available
                      </span>
                      <p
                        className="font-mono-tabular mt-1 text-2xl font-bold"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        {availableTotal}
                      </p>
                    </div>
                    <div
                      className="rounded-lg border p-3"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        Occupied
                      </span>
                      <p
                        className="font-mono-tabular mt-1 text-2xl font-bold"
                        style={{ color: 'var(--status-occupied-text)' }}
                      >
                        {occupiedTotal}
                      </p>
                    </div>
                    <div
                      className="rounded-lg border p-3"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        Maint.
                      </span>
                      <p
                        className="font-mono-tabular mt-1 text-2xl font-bold"
                        style={{ color: 'var(--status-maint-text)' }}
                      >
                        {maintenanceTotal}
                      </p>
                    </div>
                  </div>

                  <div
                    className="mt-2.5 flex items-center justify-between rounded-lg border px-3.5 py-2 text-xs"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <span className="font-mono-tabular">
                      PCs Free: {pcFreeCount}/{config.totalPCs}
                    </span>
                    <span className="font-mono-tabular">
                      PS5 VIP Free: {consoleFreeCount}/{config.totalConsoles}
                    </span>
                  </div>
                </div>

                {/* One-Click Copyable Staff WhatsApp Replies */}
                <div className="mt-6">
                  <p
                    className="text-xs font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Staff WhatsApp Quick Replies
                  </p>
                  <div className="mt-2.5 space-y-2.5">
                    {STAFF_REPLY_TEMPLATES.map((tpl) => {
                      const isCopied = copiedReplyId === tpl.id;
                      return (
                        <div
                          key={tpl.id}
                          className="rounded-lg border p-3.5"
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            borderColor: 'var(--border-subtle)',
                          }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="text-xs font-semibold"
                              style={{ color: 'var(--accent-primary)' }}
                            >
                              {tpl.label}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyStaffReply(tpl.id, tpl.text)}
                              className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                              style={{
                                borderColor: isCopied
                                  ? 'var(--accent-primary)'
                                  : 'var(--border-subtle)',
                                backgroundColor: 'var(--bg-surface)',
                                color: 'var(--text-primary)',
                              }}
                            >
                              {isCopied ? (
                                <Check className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                              <span>{isCopied ? 'Copied' : 'Copy Reply'}</span>
                            </button>
                          </div>
                          <p
                            className="mt-2 text-xs leading-relaxed"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {tpl.text}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onExitOwnerMode}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold cursor-pointer"
                  style={{
                    borderColor: 'var(--border-strong)',
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <Lock className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
                  <span>Exit & Lock Staff Mode</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-5 lg:col-span-5">
              <div
                className="rounded-xl border p-5 sm:p-6"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <h3
                  className="font-display text-2xl font-bold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Session Details
                </h3>

                <div className="mt-5 space-y-4">
                  {/* Selected Seats Readout */}
                  <div>
                    <span
                      className="block text-xs font-semibold uppercase tracking-wider"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Preferred Seat(s)
                    </span>
                    <div
                      className="mt-1.5 flex min-h-[42px] items-center justify-between rounded-lg border px-3.5 py-2 text-sm"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      <span
                        className="font-mono-tabular font-medium"
                        style={{
                          color:
                            draft.selectedSeats.length > 0
                              ? 'var(--text-primary)'
                              : 'var(--text-muted)',
                        }}
                      >
                        {draft.selectedSeats.length > 0
                          ? draft.selectedSeats.join(', ')
                          : 'Tap seats on the floor map'}
                      </span>
                      <span className="font-mono-tabular text-xs" style={{ color: 'var(--accent-primary)' }}>
                        {draft.selectedSeats.length}{' '}
                        {draft.selectedSeats.length === 1 ? 'seat' : 'seats'}
                      </span>
                    </div>
                  </div>

                  {/* Gamer Name / Tag */}
                  <div>
                    <label
                      htmlFor="gamer-tag-input"
                      className="block text-xs font-semibold uppercase tracking-wider"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Name / Gamer Tag
                    </label>
                    <input
                      id="gamer-tag-input"
                      type="text"
                      value={draft.gamerTag}
                      onChange={(e) => {
                        setFormError(null);
                        onUpdateDraft((prev) => ({ ...prev, gamerTag: e.target.value }));
                      }}
                      placeholder="e.g. Rohan / Phantom"
                      className="mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition-colors focus-visible:outline-2"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                        outlineColor: 'var(--accent-primary)',
                      }}
                    />
                  </div>

                  {/* Date & Start Time */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="booking-date"
                        className="block text-xs font-semibold uppercase tracking-wider"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        Date
                      </label>
                      <input
                        id="booking-date"
                        type="date"
                        value={draft.date}
                        onChange={(e) =>
                          onUpdateDraft((prev) => ({ ...prev, date: e.target.value }))
                        }
                        className="font-mono-tabular mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm outline-none"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="booking-time"
                        className="block text-xs font-semibold uppercase tracking-wider"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        Start Time
                      </label>
                      <select
                        id="booking-time"
                        value={draft.startTime}
                        onChange={(e) =>
                          onUpdateDraft((prev) => ({ ...prev, startTime: e.target.value }))
                        }
                        className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm outline-none"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Duration Pack Selector (Synced with live edited pass names & prices) */}
                  <div>
                    <span
                      className="block text-xs font-semibold uppercase tracking-wider"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Duration / Pass
                    </span>
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
                      {passes.map((pass) => {
                        const active = draft.duration === pass.key;
                        const packRate = getUnitPackPrice(
                          draft.zone,
                          pass.key as DurationKey,
                          config,
                          passes
                        );
                        return (
                          <button
                            key={pass.key}
                            type="button"
                            onClick={() =>
                              onUpdateDraft((prev) => ({ ...prev, duration: pass.key }))
                            }
                            className="flex flex-col items-start rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer"
                            style={{
                              borderColor: active
                                ? 'var(--accent-primary)'
                                : 'var(--border-subtle)',
                              backgroundColor: active
                                ? 'var(--bg-elevated)'
                                : 'var(--bg-canvas)',
                            }}
                          >
                            <div className="flex w-full items-center justify-between gap-2">
                              <span
                                className="truncate text-xs font-semibold"
                                style={{ color: 'var(--text-primary)' }}
                              >
                                {pass.name}
                              </span>
                              <span
                                className="font-mono-tabular text-xs font-bold shrink-0"
                                style={{ color: 'var(--accent-primary)' }}
                              >
                                {config.currency}
                                {packRate}
                              </span>
                            </div>
                            <span
                              className="mt-0.5 line-clamp-1 text-[11px]"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              {draft.zone === 'console' && pass.key !== 'night'
                                ? `${config.currency}${config.pricing.consoleHourly}/hr booth`
                                : pass.unitText}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Optional Gamer Fuel Pre-Order Summary */}
                  {snackBreakdown.lines.length > 0 && (
                    <div
                      className="rounded-lg border p-3"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-xs font-semibold uppercase tracking-wider"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          Gamer Fuel Pre-Order
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDraft((prev) => ({ ...prev, snackCart: {} }))
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <X className="h-3 w-3" />
                          <span>Clear</span>
                        </button>
                      </div>
                      <ul className="mt-2 space-y-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {snackBreakdown.lines.map((entry) => (
                          <li
                            key={entry.item.id}
                            className="flex items-center justify-between gap-2"
                          >
                            <span>
                              {entry.qty}× {entry.item.name}
                            </span>
                            <span className="font-mono-tabular">
                              {config.currency}
                              {entry.subtotal}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Live Estimated Total & Notice */}
                <div
                  className="mt-6 rounded-lg border p-4"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                        Estimated Total ({getDurationDisplayLabel(draft.duration, passes)})
                      </p>
                      <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                        {config.currency}
                        {unitPrice} × {stationCount}{' '}
                        {stationCount === 1 ? 'station' : 'stations'}
                        {snackBreakdown.total > 0
                          ? ` + ${config.currency}${snackBreakdown.total} fuel`
                          : ''}
                        {draft.selectedSeats.length === 0 ? ' (preview)' : ''}
                      </p>
                    </div>
                    <p
                      className="font-mono-tabular text-3xl font-bold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {config.currency}
                      {estimatedTotal}
                    </p>
                  </div>

                  <p
                    className="mt-3 border-t pt-2.5 text-xs font-medium"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--accent-primary)',
                    }}
                  >
                    No advance payment needed — Owner confirms slot on WhatsApp
                  </p>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="mt-4 flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs"
                    style={{
                      borderColor: 'var(--status-error-border)',
                      backgroundColor: 'var(--status-error-bg)',
                      color: 'var(--status-error-text)',
                    }}
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Primary WhatsApp CTA */}
                <a
                  href={isReadyToSend ? whatsappUrl : '#seat-selector'}
                  target={isReadyToSend ? '_blank' : undefined}
                  rel={isReadyToSend ? 'noopener noreferrer' : undefined}
                  onClick={handleWhatsAppClick}
                  className="btn-glow mt-5 flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-sm font-bold whitespace-nowrap"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-contrast)',
                  }}
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Ask Owner on WhatsApp</span>
                </a>
              </div>

              {/* Copyable Summary Card for Desktop Users */}
              <div
                className="rounded-xl border p-4 sm:p-5"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Desktop Fallback · Copyable Inquiry Summary
                  </p>
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      backgroundColor: 'var(--bg-canvas)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {copiedSummary ? (
                      <Check className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedSummary ? 'Copied' : 'Copy Message'}</span>
                  </button>
                </div>
                <pre
                  className="font-mono-tabular mt-3 overflow-x-auto whitespace-pre-wrap rounded-lg border p-3 text-xs leading-relaxed"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {formattedMessage}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function SeatTile({
  seat,
  isSelected,
  ownerDemoMode,
  onClick,
}: {
  seat: SeatItem;
  isSelected: boolean;
  ownerDemoMode: boolean;
  onClick: () => void;
}) {
  const statusInfo = getSeatVisualState(seat.status, isSelected);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      aria-label={`${seat.label}, ${statusInfo.label}${
        ownerDemoMode ? ', click to toggle status' : ''
      }`}
      className="surface-hover flex min-h-[78px] flex-col justify-between rounded-lg border p-3 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
      style={{
        borderColor: statusInfo.borderColor,
        backgroundColor: statusInfo.bgColor,
        outlineColor: 'var(--accent-primary)',
      }}
    >
      <div className="flex w-full items-center justify-between gap-2">
        <span
          className="font-mono-tabular text-sm font-bold"
          style={{ color: statusInfo.titleColor }}
        >
          {seat.label}
        </span>
        {statusInfo.icon}
      </div>
      <div className="mt-2 flex items-center justify-between gap-1 text-[11px] font-medium">
        <span style={{ color: statusInfo.subColor }}>{statusInfo.label}</span>
        <span style={{ color: 'var(--text-muted)' }}>
          {seat.zone === 'console' ? '65" 4K' : '240Hz'}
        </span>
      </div>
    </button>
  );
}

function getSeatVisualState(status: SeatStatus, isSelected: boolean) {
  if (isSelected) {
    return {
      label: 'Selected',
      borderColor: 'var(--accent-primary)',
      bgColor: 'var(--bg-elevated)',
      titleColor: 'var(--accent-primary)',
      subColor: 'var(--accent-primary)',
      icon: <Check className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />,
    };
  }

  switch (status) {
    case 'available':
      return {
        label: 'Free',
        borderColor: 'var(--border-subtle)',
        bgColor: 'var(--bg-canvas)',
        titleColor: 'var(--text-primary)',
        subColor: 'var(--text-secondary)',
        icon: <CheckCircle2 className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />,
      };
    case 'occupied':
      return {
        label: 'Occupied',
        borderColor: 'var(--status-occupied-border)',
        bgColor: 'var(--status-occupied-bg)',
        titleColor: 'var(--text-secondary)',
        subColor: 'var(--status-occupied-text)',
        icon: <UserCheck className="h-4 w-4" style={{ color: 'var(--status-occupied-text)' }} />,
      };
    case 'maintenance':
      return {
        label: 'Maint.',
        borderColor: 'var(--status-maint-border)',
        bgColor: 'var(--status-maint-bg)',
        titleColor: 'var(--text-muted)',
        subColor: 'var(--status-maint-text)',
        icon: <Wrench className="h-4 w-4" style={{ color: 'var(--status-maint-text)' }} />,
      };
  }
}
