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

export function formatPad(num: number): string {
  return String(num).padStart(2, '0');
}

export function createInitialSeats(totalPCs: number, totalConsoles: number): SeatItem[] {
  const occupiedPcIndices = new Set([2, 3, 7, 12]);
  const maintenancePcIndices = new Set([15]);

  const pcs: SeatItem[] = Array.from({ length: totalPCs }, (_, idx) => {
    const num = idx + 1;
    let status: SeatStatus = 'available';
    if (occupiedPcIndices.has(num)) status = 'occupied';
    if (maintenancePcIndices.has(num)) status = 'maintenance';

    const bank = num <= Math.ceil(totalPCs / 2) ? 'Arena Row A' : 'Arena Row B';
    return {
      id: `PC-${formatPad(num)}`,
      label: `PC-${formatPad(num)}`,
      zone: 'pc',
      rowLabel: bank,
      status,
    };
  });

  const consoles: SeatItem[] = Array.from({ length: totalConsoles }, (_, idx) => {
    const num = idx + 1;
    const status: SeatStatus = num === 2 ? 'occupied' : 'available';
    return {
      id: `PS5-${formatPad(num)}`,
      label: `PS5-${formatPad(num)}`,
      zone: 'console',
      rowLabel: 'VIP Lounge',
      status,
    };
  });

  return [...pcs, ...consoles];
}

export function getUnitPackPrice(
  zone: ZoneType,
  duration: DurationKey,
  config: CafeConfig,
  passes?: PassPack[]
): number {
  const matchedPass = passes?.find((p) => p.key === duration);

  if (zone === 'console') {
    switch (duration) {
      case '1hr':
        return config.pricing.consoleHourly;
      case '3hr':
        return config.pricing.consoleHourly * 3;
      case '5hr':
        return config.pricing.consoleHourly * 5;
      case 'night':
        return matchedPass ? matchedPass.price : config.pricing.nightPass;
    }
  }

  if (matchedPass) {
    return matchedPass.price;
  }

  switch (duration) {
    case '1hr':
      return config.pricing.pcHourly;
    case '3hr':
      return config.pricing.pcThreeHour;
    case '5hr':
      return config.pricing.pcFiveHour;
    case 'night':
      return config.pricing.nightPass;
  }
}

export function getDurationDisplayLabel(duration: DurationKey, passes?: PassPack[]): string {
  const matched = passes?.find((p) => p.key === duration);
  if (matched) return matched.name;

  switch (duration) {
    case '1hr':
      return '1 Hour';
    case '3hr':
      return '3-Hour Power Pack';
    case '5hr':
      return '5-Hour Grind';
    case 'night':
      return 'All-Night Pass';
  }
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return 'Today';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function getSnackCartBreakdown(
  snackCart: Record<string, number>,
  menuItems: MenuItem[]
): { lines: { item: MenuItem; qty: number; subtotal: number }[]; total: number } {
  const lines: { item: MenuItem; qty: number; subtotal: number }[] = [];
  let total = 0;

  for (const item of menuItems) {
    const qty = snackCart[item.id] ?? 0;
    if (qty > 0 && item.inStock) {
      const subtotal = item.price * qty;
      total += subtotal;
      lines.push({ item, qty, subtotal });
    }
  }

  return { lines, total };
}

export function buildBookingMessage(
  draft: BookingDraft,
  config: CafeConfig,
  passes: PassPack[],
  menuItems: MenuItem[]
): string {
  const zoneLabel = draft.zone === 'pc' ? 'Pro PC Arena' : 'Console VIP Lounge';
  const seatsLabel =
    draft.selectedSeats.length > 0 ? draft.selectedSeats.join(', ') : 'Any available seat';
  const unitPrice = getUnitPackPrice(draft.zone, draft.duration, config, passes);
  const multiplier = Math.max(draft.selectedSeats.length, 1);
  const seatsTotal = unitPrice * multiplier;
  const snackBreakdown = getSnackCartBreakdown(draft.snackCart, menuItems);
  const grandTotal = seatsTotal + snackBreakdown.total;
  const durationLabel = getDurationDisplayLabel(draft.duration, passes);
  const gamer = draft.gamerTag.trim() || 'Guest Gamer';

  const messageLines = [
    `Hi ${config.cafeName} Desk! I'd like to check slot availability:`,
    ``,
    `• Name / Tag: ${gamer}`,
    `• Zone: ${zoneLabel}`,
    `• Preferred Seat(s): ${seatsLabel} (${multiplier} ${multiplier === 1 ? 'station' : 'stations'})`,
    `• Date: ${formatDisplayDate(draft.date)}`,
    `• Start Time: ${draft.startTime}`,
    `• Pass / Duration: ${durationLabel} (${config.currency}${unitPrice}/station)`,
  ];

  if (snackBreakdown.lines.length > 0) {
    const snackText = snackBreakdown.lines
      .map((entry) => `${entry.qty}× ${entry.item.name} (${config.currency}${entry.subtotal})`)
      .join(', ');
    messageLines.push(`• Gamer Fuel Pre-Order: ${snackText}`);
  }

  messageLines.push(`• Estimated Total: ${config.currency}${grandTotal}`);
  messageLines.push(``);
  messageLines.push(`Please confirm if these seats are free. Thanks!`);

  return messageLines.join('\n');
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const sanitizedNumber = whatsappNumber.replace(/[^\d]/g, '');
  return `https://wa.me/${sanitizedNumber}?text=${encodeURIComponent(message)}`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
