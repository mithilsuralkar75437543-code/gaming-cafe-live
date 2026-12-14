import type {
  CafeConfig,
  DurationKey,
  MenuCategory,
  MenuItem,
  PassPack,
  ThemeKey,
  TournamentItem,
} from '../types/cafe';

export const VENUE_IMAGES = {
  heroArena: '/src/assets/images/hero_esports_arena_1797167399430.jpg',
  proPcArena: '/src/assets/images/zone_pro_pc_arena_1797167399592.jpg',
  consoleVip: '/src/assets/images/zone_console_vip_1797167400657.jpg',
  snackCounter: '/src/assets/images/gallery_snack_counter_1797221191630.jpg',
  tournamentStage: '/src/assets/images/gallery_tournament_stage_1797221190645.jpg',
} as const;

export interface ThemeOption {
  key: ThemeKey;
  label: string;
  shortLabel: string;
  subtitle: string;
  swatches: [string, string, string];
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    key: 'midnight',
    label: 'Midnight Slate',
    shortLabel: 'Midnight',
    subtitle: 'Night comfort',
    swatches: ['#0F172A', '#38BDF8', '#818CF8'],
  },
  {
    key: 'dusk',
    label: 'Warm Dusk',
    shortLabel: 'Warm Dusk',
    subtitle: 'Low blue light',
    swatches: ['#1C1917', '#F59E0B', '#F5F5F4'],
  },
  {
    key: 'daylight',
    label: 'Soft Daylight',
    shortLabel: 'Daylight',
    subtitle: 'Glare-free light',
    swatches: ['#F8FAFC', '#4F46E5', '#1E293B'],
  },
  {
    key: 'cyberpunk',
    label: 'Cyberpunk Neon',
    shortLabel: 'Cyberpunk',
    subtitle: 'High contrast',
    swatches: ['#09090B', '#06B6D4', '#8B5CF6'],
  },
];

export const HARDWARE_HIGHLIGHTS = [
  { label: 'Graphics', value: 'RTX 4070 / 4080', detail: 'DLSS 3.5 & Frame Gen' },
  { label: 'Displays', value: '240Hz+ IPS', detail: '0.5ms Esports Panels' },
  { label: 'Network', value: '1 Gbps Fiber', detail: 'Dual ISP Low-Ping Routing' },
  { label: 'Audio & Gear', value: 'Pro Peripherals', detail: 'Optical Mice & Tactile Boards' },
];

export const PC_SPECS = [
  { spec: 'GPU', value: 'NVIDIA GeForce RTX 4070 Super / RTX 4080' },
  { spec: 'CPU & RAM', value: 'Intel Core i7-14700K · 32GB DDR5 6000MHz' },
  { spec: 'Display', value: '25" 240Hz Fast IPS (1080p Competitive)' },
  { spec: 'Peripherals', value: '8000Hz Wireless Esports Mouse · Rapid-Trigger Keyboard' },
  { spec: 'Audio & Chair', value: '7.1 Surround Headset · Ergonomic Mesh Seating' },
];

export const PC_GAMES = [
  'Valorant',
  'Counter-Strike 2',
  'GTA V Online',
  'Apex Legends',
  'Dota 2',
  'EA FC 26',
  'League of Legends',
  'Fortnite',
  'PUBG: Battlegrounds',
  'Overwatch 2',
];

export const CONSOLE_SPECS = [
  { spec: 'Console', value: 'PlayStation 5 Disc Edition (120Hz VRR Output)' },
  { spec: 'Display', value: '65" 4K OLED / QLED HDR Cinema Screen' },
  { spec: 'Controllers', value: '2× DualSense Included · Up to 4× for Couch Co-Op' },
  { spec: 'Seating', value: 'Private 4-Seater Acoustic Lounge Booth' },
  { spec: 'Audio', value: 'Dolby Atmos Soundbar + Optional Wireless Headsets' },
];

export const CONSOLE_GAMES = [
  'EA FC 26',
  'Tekken 8',
  'Mortal Kombat 1',
  'NBA 2K26',
  'WWE 2K25',
  'Gran Turismo 7',
  'It Takes Two',
  'Spider-Man 2',
];

export const DURATION_OPTIONS: { key: DurationKey; label: string; shortLabel: string; sublabel: string }[] = [
  { key: '1hr', label: '1 Hour', shortLabel: '1 Hr', sublabel: 'Quick Ranked Run' },
  { key: '3hr', label: '3 Hours', shortLabel: '3 Hrs', sublabel: '3-Hour Power Pack' },
  { key: '5hr', label: '5 Hours', shortLabel: '5 Hrs', sublabel: '5-Hour Grind' },
  { key: 'night', label: 'Night Pass', shortLabel: 'Night', sublabel: '11:00 PM – 06:00 AM' },
];

export const TIME_SLOTS = [
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM',
  '06:00 PM',
  '07:00 PM',
  '08:00 PM',
  '09:00 PM',
  '10:00 PM',
  '11:00 PM (Night Pass)',
];

export function createDefaultPasses(config: CafeConfig): PassPack[] {
  const { pricing, currency } = config;
  return [
    {
      key: '1hr',
      name: '1 Hour Session',
      price: pricing.pcHourly,
      unitText: 'Per PC rig · Drop-in flex',
      details: [
        'Full access to RTX 4070 / 4080 rigs',
        '240Hz IPS display & 1 Gbps LAN',
        `PS5 VIP available at ${currency}${pricing.consoleHourly}/hr`,
      ],
    },
    {
      key: '3hr',
      name: '3-Hour Power Pack',
      price: pricing.pcThreeHour,
      unitText: `Save ${currency}${Math.max(0, pricing.pcHourly * 3 - pricing.pcThreeHour)} vs hourly`,
      highlight: true,
      details: [
        'Ideal for 3–4 ranked matches',
        'Zero lobby interruption',
        'Priority squad row seating',
      ],
    },
    {
      key: '5hr',
      name: '5-Hour Grind',
      price: pricing.pcFiveHour,
      unitText: `${currency}${Math.round(pricing.pcFiveHour / 5)}/hr effective rate`,
      details: [
        'Best value daytime marathon',
        'Free chilled water refill',
        'Switch games anytime',
      ],
    },
    {
      key: 'night',
      name: 'All-Night Pass',
      price: pricing.nightPass,
      unitText: '11:00 PM – 06:00 AM · 7 Hours',
      details: [
        'Full overnight squad lock-in',
        'Valid across Pro PC rigs',
        'Late-night cafe menu available',
      ],
    },
  ];
}

export const INITIAL_TOURNAMENTS: TournamentItem[] = [
  {
    id: 'val-5v5',
    title: 'Weekend Spike Clash',
    game: 'Valorant',
    format: '5v5 Double Elimination',
    schedule: 'Saturday · 02:00 PM',
    entryFee: 750,
    prizePool: 10000,
    slotsText: '8 / 12 Teams Registered',
    status: 'open',
  },
  {
    id: 'cs2-5v5',
    title: 'LAN Faceoff Series',
    game: 'Counter-Strike 2',
    format: '5v5 MR12 Knockout',
    schedule: 'Sunday · 01:00 PM',
    entryFee: 1000,
    prizePool: 15000,
    slotsText: '6 / 8 Teams Registered',
    status: 'open',
  },
  {
    id: 'eafc-1v1',
    title: 'VIP Couch Cup',
    game: 'EA FC 26 (PS5)',
    format: '1v1 Group + Finals',
    schedule: 'Sunday · 05:30 PM',
    entryFee: 250,
    prizePool: 4000,
    slotsText: '16 / 16 Players Registered',
    status: 'full',
  },
];

export const MENU_CATEGORIES: MenuCategory[] = [
  'All',
  'Energy Drinks',
  'Burgers & Maggi',
  'Combos',
];

export const INITIAL_CAFE_MENU: MenuItem[] = [
  {
    id: 'redbull-chilled',
    name: 'Red Bull Energy (250ml)',
    category: 'Energy Drinks',
    price: 140,
    note: 'Served Ice-Cold',
    description: 'Classic taurine boost delivered straight to your rig.',
    inStock: true,
  },
  {
    id: 'monster-ultra',
    name: 'Monster Ultra Zero (350ml)',
    category: 'Energy Drinks',
    price: 150,
    note: 'Zero Sugar',
    description: 'Crisp citrus zero-sugar stamina for long ranked queues.',
    inStock: true,
  },
  {
    id: 'iced-espresso',
    name: 'Double-Shot Iced Americano',
    category: 'Energy Drinks',
    price: 130,
    note: 'Freshly Brewed',
    description: 'House dark roast over crystal ice with zero crash.',
    inStock: true,
  },
  {
    id: 'peri-maggi',
    name: 'Peri-Peri Cheese Maggi',
    category: 'Burgers & Maggi',
    price: 110,
    note: 'Veg · Hot',
    description: 'Street-style masala noodles topped with melted cheddar and peri-peri dust.',
    inStock: true,
  },
  {
    id: 'smash-burger',
    name: 'Double Crispy Chicken Burger',
    category: 'Burgers & Maggi',
    price: 190,
    note: 'Chef Special',
    description: 'Toasted brioche bun, chipotle mayo, pickled jalapeños, and slaw.',
    inStock: true,
  },
  {
    id: 'loaded-fries',
    name: 'Jalapeño Cheese Fries',
    category: 'Burgers & Maggi',
    price: 140,
    note: 'Veg · Shareable',
    description: 'Crispy crinkle fries drizzled with warm cheese sauce.',
    inStock: false,
  },
  {
    id: 'solo-grind-combo',
    name: 'Solo Grind Fuel Combo',
    category: 'Combos',
    price: 290,
    note: 'Save ₹40',
    description: 'Any Chicken or Veg Burger + Regular Fries + Chilled Energy Drink.',
    inStock: true,
  },
  {
    id: 'squad-platter',
    name: '5-Stack Squad Platter',
    category: 'Combos',
    price: 799,
    note: 'Serves 5',
    description: '2× Loaded Cheese Fries + 3× Peri-Peri Maggi Bowls + 5× Cold Sodas.',
    inStock: true,
  },
];
