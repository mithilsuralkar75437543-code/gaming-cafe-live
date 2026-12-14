import { Check, Copy, MessageCircle, Plus, Trash2, Trophy } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { CafeConfig, TournamentItem } from '../types/cafe';
import { buildWhatsAppUrl, copyToClipboard } from '../utils/bookingHelpers';

interface TournamentsSectionProps {
  config: CafeConfig;
  tournaments: TournamentItem[];
  ownerDemoMode: boolean;
  onAddTournament: (item: Omit<TournamentItem, 'id'>) => void;
  onUpdateTournament: (id: string, patch: Partial<TournamentItem>) => void;
  onDeleteTournament: (id: string) => void;
}

export function TournamentsSection({
  config,
  tournaments,
  ownerDemoMode,
  onAddTournament,
  onUpdateTournament,
  onDeleteTournament,
}: TournamentsSectionProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [newGame, setNewGame] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newSchedule, setNewSchedule] = useState('Saturday · 04:00 PM');
  const [newFormat, setNewFormat] = useState('5v5 Knockout');
  const [newEntryFee, setNewEntryFee] = useState('500');
  const [newPrizePool, setNewPrizePool] = useState('8000');

  const buildTournamentMessage = (item: TournamentItem) =>
    [
      `Hi ${config.cafeName}! We'd like to register for ${item.title}:`,
      `• Game: ${item.game} (${item.format})`,
      `• Schedule: ${item.schedule}`,
      `• Entry Fee: ${config.currency}${item.entryFee}`,
      `• Team / Player Name: `,
      `• Captain Contact: `,
    ].join('\n');

  const handleCopy = async (item: TournamentItem) => {
    const ok = await copyToClipboard(buildTournamentMessage(item));
    if (ok) {
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!newGame.trim()) return;

    onAddTournament({
      game: newGame.trim(),
      title: newTitle.trim() || `${newGame.trim()} Weekend Cup`,
      schedule: newSchedule.trim() || 'Weekend · TBD',
      format: newFormat.trim() || '5v5 Knockout',
      entryFee: Math.max(0, Number(newEntryFee) || 0),
      prizePool: Math.max(0, Number(newPrizePool) || 0),
      slotsText: '0 / 16 Registered',
      status: 'open',
    });

    setNewGame('');
    setNewTitle('');
  };

  return (
    <section
      id="tournaments"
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
              04. Tournaments & Events
            </p>
            <h2
              className="font-display text-balance mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ color: 'var(--text-primary)' }}
            >
              {ownerDemoMode
                ? 'Add, edit, or close weekend brackets'
                : 'Weekend LAN brackets built for local squads'}
            </h2>
          </div>

          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Zero ping variance · On-site referee · Cash & store credit payouts
          </p>
        </div>

        {/* Owner Mode: Add New Tournament Form */}
        {ownerDemoMode && (
          <form
            onSubmit={handleCreate}
            className="mt-8 rounded-xl border p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
            }}
          >
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-primary)' }}>
              + Add New Tournament
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
              <input
                type="text"
                required
                placeholder="Game Name (e.g. BGMI)"
                value={newGame}
                onChange={(e) => setNewGame(e.target.value)}
                className="rounded-lg border px-3 py-2 text-xs outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <input
                type="text"
                placeholder="Event Title (optional)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="rounded-lg border px-3 py-2 text-xs outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <input
                type="text"
                placeholder="Date / Time"
                value={newSchedule}
                onChange={(e) => setNewSchedule(e.target.value)}
                className="rounded-lg border px-3 py-2 text-xs outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <input
                type="text"
                placeholder="Format (e.g. 5v5)"
                value={newFormat}
                onChange={(e) => setNewFormat(e.target.value)}
                className="rounded-lg border px-3 py-2 text-xs outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={0}
                  placeholder={`Entry ${config.currency}`}
                  aria-label={`Entry Fee in ${config.currency}`}
                  value={newEntryFee}
                  onChange={(e) => setNewEntryFee(e.target.value)}
                  className="font-mono-tabular w-full rounded-lg border px-2.5 py-2 text-xs outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
                <input
                  type="number"
                  min={0}
                  placeholder={`Prize ${config.currency}`}
                  aria-label={`Prize Pool in ${config.currency}`}
                  value={newPrizePool}
                  onChange={(e) => setNewPrizePool(e.target.value)}
                  className="font-mono-tabular w-full rounded-lg border px-2.5 py-2 text-xs outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
              <button
                type="submit"
                className="btn-glow inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-contrast)',
                }}
              >
                <Plus className="h-4 w-4" />
                <span>Add Event</span>
              </button>
            </div>
          </form>
        )}

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {tournaments.map((item) => {
            const message = buildTournamentMessage(item);
            const waUrl = buildWhatsAppUrl(config.whatsappNumber, message);
            const isCopied = copiedId === item.id;
            const isFull = item.status === 'full';

            if (ownerDemoMode) {
              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border p-5"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                  }}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateTournament(item.id, {
                            status: isFull ? 'open' : 'full',
                          })
                        }
                        className="rounded-md border px-2.5 py-1 text-xs font-semibold cursor-pointer"
                        style={{
                          borderColor: isFull
                            ? 'var(--status-maint-border)'
                            : 'var(--accent-primary)',
                          backgroundColor: isFull
                            ? 'var(--status-maint-bg)'
                            : 'var(--bg-elevated)',
                          color: isFull ? 'var(--status-maint-text)' : 'var(--accent-primary)',
                        }}
                      >
                        {isFull ? 'Slots Full (Click to Open)' : 'Registration Open'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteTournament(item.id)}
                        aria-label={`Delete ${item.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border cursor-pointer"
                        style={{
                          borderColor: 'var(--status-error-border)',
                          backgroundColor: 'var(--status-error-bg)',
                          color: 'var(--status-error-text)',
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
                          Game
                        </label>
                        <input
                          type="text"
                          value={item.game}
                          onChange={(e) =>
                            onUpdateTournament(item.id, { game: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-primary)',
                          }}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
                          Format
                        </label>
                        <input
                          type="text"
                          value={item.format}
                          onChange={(e) =>
                            onUpdateTournament(item.id, { format: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-primary)',
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
                        Event Title
                      </label>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          onUpdateTournament(item.id, { title: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border px-2.5 py-1.5 text-sm font-semibold outline-none"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
                          Date / Time
                        </label>
                        <input
                          type="text"
                          value={item.schedule}
                          onChange={(e) =>
                            onUpdateTournament(item.id, { schedule: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-primary)',
                          }}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
                          Slots Note
                        </label>
                        <input
                          type="text"
                          value={item.slotsText}
                          onChange={(e) =>
                            onUpdateTournament(item.id, { slotsText: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-primary)',
                          }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
                          Entry ({config.currency})
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={item.entryFee}
                          onChange={(e) =>
                            onUpdateTournament(item.id, {
                              entryFee: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="font-mono-tabular mt-1 w-full rounded-lg border px-2.5 py-1.5 text-sm font-bold outline-none"
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-primary)',
                          }}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
                          Prize Pool ({config.currency})
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={item.prizePool}
                          onChange={(e) =>
                            onUpdateTournament(item.id, {
                              prizePool: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="font-mono-tabular mt-1 w-full rounded-lg border px-2.5 py-1.5 text-sm font-bold outline-none"
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--accent-primary)',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </article>
              );
            }

            return (
              <article
                key={item.id}
                className="surface-hover flex flex-col justify-between rounded-xl border p-6"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold" style={{ color: 'var(--accent-primary)' }}>
                      {item.game}
                    </span>
                    <span
                      className="font-semibold"
                      style={{
                        color: isFull ? 'var(--status-maint-text)' : 'var(--text-muted)',
                      }}
                    >
                      {isFull ? 'Slots Full' : item.schedule}
                    </span>
                  </div>

                  <h3
                    className="font-display mt-2 text-2xl font-bold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                    {item.format} · {isFull ? 'Bracket Closed' : item.slotsText}
                  </p>

                  <div
                    className="mt-5 grid grid-cols-2 gap-3 border-y py-4"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <div>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        Entry Fee
                      </span>
                      <p
                        className="font-mono-tabular mt-0.5 text-xl font-bold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {config.currency}
                        {item.entryFee}
                      </p>
                    </div>
                    <div>
                      <span
                        className="inline-flex items-center gap-1 text-xs"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <Trophy className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
                        <span>Prize Pool</span>
                      </span>
                      <p
                        className="font-mono-tabular mt-0.5 text-xl font-bold"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        {config.currency}
                        {item.prizePool.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                </div>

                {isFull ? (
                  <div
                    className="mt-5 flex items-center justify-center rounded-lg border px-4 py-2.5 text-sm font-semibold"
                    style={{
                      borderColor: 'var(--status-maint-border)',
                      backgroundColor: 'var(--status-maint-bg)',
                      color: 'var(--status-maint-text)',
                    }}
                  >
                    Slots Full · Registration Closed
                  </div>
                ) : (
                  <div className="mt-5 flex items-center gap-2">
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-glow inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap"
                      style={{
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--accent-primary-contrast)',
                      }}
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Register via WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      aria-label={`Copy registration message for ${item.title}`}
                      title="Copy registration message"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border cursor-pointer shrink-0"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        backgroundColor: 'var(--bg-canvas)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {isCopied ? (
                        <Check className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
