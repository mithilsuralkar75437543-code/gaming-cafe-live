export type ThemeKey = 'midnight' | 'dusk' | 'daylight' | 'cyberpunk';

export type ZoneType = 'pc' | 'console';

export type SeatStatus = 'available' | 'occupied' | 'maintenance';

export type DurationKey = '1hr' | '3hr' | '5hr' | 'night';

export type MenuCategory = 'All' | 'Energy Drinks' | 'Burgers & Maggi' | 'Combos';

export type TournamentStatus = 'open' | 'full';

export interface CafePricing {
  pcHourly: number;
  pcThreeHour: number;
  pcFiveHour: number;
  consoleHourly: number;
  nightPass: number;
}

export interface GalleryImageItem {
  id: string;
  url: string;
  caption: string;
}

export interface GamerReviewItem {
  id: string;
  name: string;
  rating: number;
  game: string;
  quote: string;
}

export interface CafeConfig {
  cafeName: string;
  tagline: string;
  city: string;
  whatsappNumber: string;
  currency: string;
  totalPCs: number;
  totalConsoles: number;
  address: string;
  hours: string;
  ownerPin: string;
  pricing: CafePricing;
  galleryImages: GalleryImageItem[];
  reviews: GamerReviewItem[];
}

export interface PassPack {
  key: DurationKey;
  name: string;
  price: number;
  unitText: string;
  highlight?: boolean;
  details: string[];
}

export interface SeatItem {
  id: string;
  label: string;
  zone: ZoneType;
  rowLabel: string;
  status: SeatStatus;
}

export interface BookingDraft {
  zone: ZoneType;
  selectedSeats: string[];
  date: string;
  startTime: string;
  duration: DurationKey;
  gamerTag: string;
  snackCart: Record<string, number>;
}

export interface TournamentItem {
  id: string;
  title: string;
  game: string;
  format: string;
  schedule: string;
  entryFee: number;
  prizePool: number;
  slotsText: string;
  status: TournamentStatus;
}

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'All'>;
  price: number;
  note: string;
  description: string;
  inStock: boolean;
}
