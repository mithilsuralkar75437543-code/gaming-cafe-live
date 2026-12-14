import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { MENU_CATEGORIES } from '../data/cafeData';
import type { CafeConfig, MenuCategory, MenuItem } from '../types/cafe';

interface MenuSectionProps {
  config: CafeConfig;
  menuItems: MenuItem[];
  ownerDemoMode: boolean;
  snackCart: Record<string, number>;
  onAddMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  onUpdateMenuItem: (id: string, patch: Partial<MenuItem>) => void;
  onDeleteMenuItem: (id: string) => void;
  onChangeSnackQty: (itemId: string, delta: number) => void;
  onJumpToInquiry: () => void;
}

export function MenuSection({
  config,
  menuItems,
  ownerDemoMode,
  snackCart,
  onAddMenuItem,
  onUpdateMenuItem,
  onDeleteMenuItem,
  onChangeSnackQty,
  onJumpToInquiry,
}: MenuSectionProps) {
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('All');
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<Exclude<MenuCategory, 'All'>>('Energy Drinks');
  const [newPrice, setNewPrice] = useState('150');
  const [newNote, setNewNote] = useState('Fresh');

  const filteredItems =
    activeCategory === 'All'
      ? menuItems
      : menuItems.filter((item) => item.category === activeCategory);

  const totalSnacksCount = menuItems.reduce(
    (sum, item) => sum + (item.inStock ? snackCart[item.id] ?? 0 : 0),
    0
  );

  const handleCreateItem = (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    onAddMenuItem({
      name: newName.trim(),
      category: newCategory,
      price: Math.max(0, Number(newPrice) || 0),
      note: newNote.trim() || 'In-Cafe',
      description: 'Prepared fresh at the cafe counter and served at your desk.',
      inStock: true,
    });

    setNewName('');
    setNewPrice('150');
  };

  return (
    <section
      id="menu"
      className="border-t py-16 sm:py-22"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p
              className="text-xs font-semibold tracking-wider uppercase"
              style={{ color: 'var(--accent-primary)' }}
            >
              05. Gamer Fuel (In-Cafe Menu)
            </p>
            <h2
              className="font-display text-balance mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ color: 'var(--text-primary)' }}
            >
              {ownerDemoMode
                ? 'Manage snack stock, prices & new menu items'
                : 'Order to your desk between rounds'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!ownerDemoMode && totalSnacksCount > 0 && (
              <button
                type="button"
                onClick={onJumpToInquiry}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer"
                style={{
                  borderColor: 'var(--accent-primary)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--accent-primary)',
                }}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>{totalSnacksCount} Added to Inquiry</span>
              </button>
            )}

            {/* Interactive Category Filter Bar */}
            <div
              className="inline-flex flex-wrap gap-1 rounded-xl border p-1"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
              role="tablist"
              aria-label="Menu categories"
            >
              {MENU_CATEGORIES.map((category) => {
                const active = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCategory(category)}
                    className="rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'transparent',
                      color: active ? 'var(--accent-primary-contrast)' : 'var(--text-secondary)',
                    }}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Owner Mode: + Add Menu Item Form */}
        {ownerDemoMode && (
          <form
            onSubmit={handleCreateItem}
            className="mt-8 rounded-xl border p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
            }}
          >
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-primary)' }}>
              + Add Menu Item
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <input
                type="text"
                required
                placeholder="Item Name (e.g. Cold Coffee)"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="rounded-lg border px-3 py-2 text-xs outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <select
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as Exclude<MenuCategory, 'All'>)
                }
                className="rounded-lg border px-3 py-2 text-xs outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="Energy Drinks">Energy Drinks</option>
                <option value="Burgers & Maggi">Burgers & Maggi</option>
                <option value="Combos">Combos</option>
              </select>
              <input
                type="number"
                min={0}
                required
                placeholder={`Price (${config.currency})`}
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="font-mono-tabular rounded-lg border px-3 py-2 text-xs outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <input
                type="text"
                placeholder="Note (e.g. Veg · Chilled)"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                className="rounded-lg border px-3 py-2 text-xs outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <button
                type="submit"
                className="btn-glow inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-contrast)',
                }}
              >
                <Plus className="h-4 w-4" />
                <span>Add Menu Item</span>
              </button>
            </div>
          </form>
        )}

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredItems.map((item) => {
            const qty = snackCart[item.id] ?? 0;

            if (ownerDemoMode) {
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border p-4"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: item.inStock
                      ? 'var(--border-strong)'
                      : 'var(--status-maint-border)',
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateMenuItem(item.id, { inStock: !item.inStock })
                        }
                        className="rounded-md border px-2.5 py-1 text-xs font-semibold cursor-pointer"
                        style={{
                          borderColor: item.inStock
                            ? 'var(--accent-primary)'
                            : 'var(--status-maint-border)',
                          backgroundColor: item.inStock
                            ? 'var(--bg-elevated)'
                            : 'var(--status-maint-bg)',
                          color: item.inStock
                            ? 'var(--accent-primary)'
                            : 'var(--status-maint-text)',
                        }}
                      >
                        {item.inStock ? 'In Stock' : 'Sold Out'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteMenuItem(item.id)}
                        aria-label={`Delete ${item.name}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border cursor-pointer"
                        style={{
                          borderColor: 'var(--status-error-border)',
                          backgroundColor: 'var(--status-error-bg)',
                          color: 'var(--status-error-text)',
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <h3
                      className="mt-2.5 text-sm font-semibold leading-snug"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {item.name}
                    </h3>
                    <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                      {item.category}
                    </p>
                  </div>

                  <div
                    className="flex items-center justify-between gap-2 border-t pt-3"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <label
                      htmlFor={`menu-price-${item.id}`}
                      className="text-xs font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Price ({config.currency})
                    </label>
                    <input
                      id={`menu-price-${item.id}`}
                      type="number"
                      min={0}
                      value={item.price}
                      onChange={(e) =>
                        onUpdateMenuItem(item.id, {
                          price: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="font-mono-tabular w-24 rounded-md border px-2.5 py-1 text-right text-sm font-bold outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                </div>
              );
            }

            return (
              <div
                key={item.id}
                className={`surface-hover flex flex-col justify-between rounded-xl border p-5 transition-opacity ${
                  item.inStock ? 'opacity-100' : 'opacity-55'
                }`}
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span style={{ color: 'var(--text-muted)' }}>{item.category}</span>
                    {item.inStock ? (
                      <span style={{ color: 'var(--accent-primary)' }}>{item.note}</span>
                    ) : (
                      <span
                        className="rounded px-1.5 py-0.5 text-[11px] font-bold uppercase"
                        style={{
                          backgroundColor: 'var(--status-maint-bg)',
                          color: 'var(--status-maint-text)',
                        }}
                      >
                        Sold Out
                      </span>
                    )}
                  </div>

                  <h3
                    className="mt-2 text-base font-semibold leading-snug"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {item.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {item.description}
                  </p>
                </div>

                <div
                  className="mt-4 flex items-center justify-between gap-2 border-t pt-3"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <span
                    className="font-mono-tabular text-base font-bold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {config.currency}
                    {item.price}
                  </span>

                  {!item.inStock ? (
                    <button
                      type="button"
                      disabled
                      className="rounded-md border px-2.5 py-1 text-xs font-semibold cursor-not-allowed"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        backgroundColor: 'var(--bg-canvas)',
                        color: 'var(--text-muted)',
                      }}
                    >
                      Sold Out
                    </button>
                  ) : qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => onChangeSnackQty(item.id, 1)}
                      className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold cursor-pointer transition-colors"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        backgroundColor: 'var(--bg-canvas)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add to Inquiry</span>
                    </button>
                  ) : (
                    <div
                      className="inline-flex items-center gap-1.5 rounded-md border p-0.5"
                      style={{
                        borderColor: 'var(--accent-primary)',
                        backgroundColor: 'var(--bg-canvas)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => onChangeSnackQty(item.id, -1)}
                        aria-label={`Remove one ${item.name}`}
                        className="inline-flex h-6 w-6 items-center justify-center rounded cursor-pointer"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span
                        className="font-mono-tabular min-w-[18px] text-center text-xs font-bold"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onChangeSnackQty(item.id, 1)}
                        aria-label={`Add one ${item.name}`}
                        className="inline-flex h-6 w-6 items-center justify-center rounded cursor-pointer"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
