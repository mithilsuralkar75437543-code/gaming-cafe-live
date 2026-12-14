/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { signOut } from 'firebase/auth';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { AlertCircle, Cloud, Lock, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FooterSection } from './components/FooterSection';
import { GalleryReviewsSection } from './components/GalleryReviewsSection';
import { HeroSection } from './components/HeroSection';
import { MenuSection } from './components/MenuSection';
import { Navbar } from './components/Navbar';
import { PricingSection } from './components/PricingSection';
import { SeatBookingSection } from './components/SeatBookingSection';
import { StaffPinModal } from './components/StaffPinModal';
import { TournamentsSection } from './components/TournamentsSection';
import { ZonesShowcase } from './components/ZonesShowcase';
import {
  createDefaultPasses,
  INITIAL_CAFE_MENU,
  INITIAL_TOURNAMENTS,
  VENUE_IMAGES,
} from './data/cafeData';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import type {
  BookingDraft,
  CafeConfig,
  DurationKey,
  GalleryImageItem,
  GamerReviewItem,
  MenuItem,
  PassPack,
  SeatItem,
  SeatStatus,
  ThemeKey,
  TournamentItem,
  ZoneType,
} from './types/cafe';
import { createInitialSeats } from './utils/bookingHelpers';

/**
 * ============================================================================
 * WHITE-LABEL CAFE CONFIGURATION
 * Edit the values below to customize this template for any gaming cafe.
 * ============================================================================
 */
export const CAFE_CONFIG: CafeConfig = {
  // Display name shown in navbar, hero metadata, WhatsApp messages, and footer
  cafeName: '[CAFE NAME]',
  // Short positioning tagline shown in hero and footer
  tagline: 'HIGH-FPS GAMING & ESPORTS LOUNGE',
  // City and state shown in venue details
  city: '[CITY, STATE]',
  // WhatsApp business number with country code, no '+' or spaces (e.g., "919876543210")
  whatsappNumber: '910000000000',
  // Currency symbol used across hourly passes, seat totals, tournaments, and menu
  currency: '₹',
  // Total PC stations rendered on the floor map (recommended 10–20)
  totalPCs: 16,
  // Total PS5 / Console stations rendered in the VIP Lounge
  totalConsoles: 4,
  // Street address shown in the location footer
  address: '[FULL STREET ADDRESS]',
  // Daily operating hours
  hours: '10:00 AM – 11:00 PM Daily',
  // PIN required to unlock Staff / Owner Mode (customize per client)
  ownerPin: '1234',
  // Session pricing in your chosen currency
  pricing: {
    pcHourly: 100,
    pcThreeHour: 270,
    pcFiveHour: 400,
    consoleHourly: 200,
    nightPass: 499,
  },
  // Default photo gallery shown in "Inside the Arena" (customizable per client)
  galleryImages: [
    {
      id: 'gal-1',
      url: VENUE_IMAGES.heroArena,
      caption: 'Main 16-PC Esports Row',
    },
    {
      id: 'gal-2',
      url: VENUE_IMAGES.proPcArena,
      caption: '240Hz Competitive Rig Setup',
    },
    {
      id: 'gal-3',
      url: VENUE_IMAGES.consoleVip,
      caption: 'PS5 VIP Couch Lounge',
    },
    {
      id: 'gal-4',
      url: VENUE_IMAGES.snackCounter,
      caption: 'Snack & Fuel Counter',
    },
    {
      id: 'gal-5',
      url: VENUE_IMAGES.tournamentStage,
      caption: 'Weekend LAN Tournament Stage',
    },
  ],
  // Default gamer reviews shown in "Inside the Arena"
  reviews: [
    {
      id: 'rev-1',
      name: 'Aarav Mehta',
      rating: 5,
      game: 'Valorant',
      quote:
        'Consistent 300+ FPS on 240Hz monitors with zero packet loss. Our 5-stack books Row A every weekend.',
    },
    {
      id: 'rev-2',
      name: 'Kabir Sharma',
      rating: 5,
      game: 'EA FC 26 (PS5)',
      quote:
        'The PS5 VIP lounge is super comfortable for couch tournaments. 65-inch OLED and cold coffee to the booth is unbeatable.',
    },
    {
      id: 'rev-3',
      name: 'Neha Kulkarni',
      rating: 5,
      game: 'Counter-Strike 2',
      quote:
        'Clean desks, rapid-trigger keyboards, and instant WhatsApp slot confirmation without paying an advance online.',
    },
  ],
};

const SANITIZED_CAFE_NAME =
  CAFE_CONFIG.cafeName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'default_cafe';

const THEME_STORAGE_KEY = `${SANITIZED_CAFE_NAME}_theme_v2`;
const CAFE_DOC_PATH = `cafes/${SANITIZED_CAFE_NAME}`;

interface CafeFirestorePayload {
  seats: SeatItem[];
  passes: PassPack[];
  consoleHourly: number;
  tournaments: TournamentItem[];
  menuItems: MenuItem[];
  galleryImages: GalleryImageItem[];
  reviews: GamerReviewItem[];
  updatedAt?: string;
}

function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getNextSeatStatus(current: SeatStatus): SeatStatus {
  if (current === 'available') return 'occupied';
  if (current === 'occupied') return 'maintenance';
  return 'available';
}

export default function App() {
  const [activeTheme, setActiveTheme] = useState<ThemeKey>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (
        saved === 'midnight' ||
        saved === 'dusk' ||
        saved === 'daylight' ||
        saved === 'cyberpunk'
      ) {
        return saved;
      }
    } catch {
      // Ignore storage access errors in private browsing
    }
    return 'midnight';
  });

  const [ownerDemoMode, setOwnerDemoMode] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const [seats, setSeats] = useState<SeatItem[]>(() =>
    createInitialSeats(CAFE_CONFIG.totalPCs, CAFE_CONFIG.totalConsoles)
  );
  const [passes, setPasses] = useState<PassPack[]>(() =>
    createDefaultPasses(CAFE_CONFIG)
  );
  const [consoleHourly, setConsoleHourly] = useState<number>(
    CAFE_CONFIG.pricing.consoleHourly
  );
  const [tournaments, setTournaments] = useState<TournamentItem[]>(INITIAL_TOURNAMENTS);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_CAFE_MENU);
  const [galleryImages, setGalleryImages] = useState<GalleryImageItem[]>(
    CAFE_CONFIG.galleryImages
  );
  const [reviews, setReviews] = useState<GamerReviewItem[]>(CAFE_CONFIG.reviews);

  const [bookingDraft, setBookingDraft] = useState<BookingDraft>(() => ({
    zone: 'pc',
    selectedSeats: [],
    date: getTodayIsoDate(),
    startTime: '06:00 PM',
    duration: '3hr',
    gamerTag: '',
    snackCart: {},
  }));

  const pendingPatchRef = useRef<Partial<CafeFirestorePayload>>({});
  const writeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const persistToFirestore = useCallback(
    async (patch: Partial<CafeFirestorePayload>) => {
      if (!auth.currentUser) {
        setSyncError('Staff authentication required to save changes.');
        return;
      }

      setIsSyncing(true);
      setSyncError(null);
      try {
        await setDoc(
          doc(db, 'cafes', SANITIZED_CAFE_NAME),
          {
            ...patch,
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
      } catch (error) {
        const info = handleFirestoreError(error, OperationType.WRITE, CAFE_DOC_PATH);
        setSyncError(`Sync failed: ${info.error}`);
      } finally {
        setIsSyncing(false);
      }
    },
    []
  );

  const scheduleDebouncedWrite = useCallback(
    (patch: Partial<CafeFirestorePayload>) => {
      pendingPatchRef.current = {
        ...pendingPatchRef.current,
        ...patch,
      };
      if (writeTimerRef.current) {
        clearTimeout(writeTimerRef.current);
      }
      writeTimerRef.current = setTimeout(() => {
        const payload = pendingPatchRef.current;
        pendingPatchRef.current = {};
        writeTimerRef.current = null;
        if (Object.keys(payload).length > 0) {
          void persistToFirestore(payload);
        }
      }, 450);
    },
    [persistToFirestore]
  );

  const flushPendingWrites = useCallback(async () => {
    if (writeTimerRef.current) {
      clearTimeout(writeTimerRef.current);
      writeTimerRef.current = null;
    }
    const payload = pendingPatchRef.current;
    pendingPatchRef.current = {};
    if (Object.keys(payload).length > 0 && auth.currentUser) {
      await persistToFirestore(payload);
    }
  }, [persistToFirestore]);

  // Real-time Firestore subscription across all devices
  useEffect(() => {
    const cafeDocRef = doc(db, 'cafes', SANITIZED_CAFE_NAME);
    const unsubscribe = onSnapshot(
      cafeDocRef,
      (snapshot) => {
        // Avoid overwriting active local keystrokes while a debounced write is queued
        if (writeTimerRef.current !== null || snapshot.metadata.hasPendingWrites) {
          return;
        }

        if (!snapshot.exists()) {
          return;
        }

        const data = snapshot.data() as Partial<CafeFirestorePayload>;
        const expectedSeatCount = CAFE_CONFIG.totalPCs + CAFE_CONFIG.totalConsoles;

        if (Array.isArray(data.seats) && data.seats.length === expectedSeatCount) {
          setSeats(data.seats);
        }
        if (Array.isArray(data.passes) && data.passes.length > 0) {
          setPasses(data.passes);
        }
        if (typeof data.consoleHourly === 'number' && data.consoleHourly >= 0) {
          setConsoleHourly(data.consoleHourly);
        }
        if (Array.isArray(data.tournaments)) {
          setTournaments(data.tournaments);
        }
        if (Array.isArray(data.menuItems)) {
          setMenuItems(data.menuItems);
        }
        if (Array.isArray(data.galleryImages)) {
          setGalleryImages(data.galleryImages);
        }
        if (Array.isArray(data.reviews)) {
          setReviews(data.reviews);
        }
      },
      (error) => {
        const info = handleFirestoreError(error, OperationType.GET, CAFE_DOC_PATH);
        setSyncError(`Live sync paused: ${info.error}`);
      }
    );

    return () => {
      unsubscribe();
      if (writeTimerRef.current) {
        clearTimeout(writeTimerRef.current);
      }
    };
  }, []);

  // Live effective config syncing owner-edited pass prices, console rate, gallery, and reviews
  const effectiveConfig: CafeConfig = useMemo(() => {
    const findPrice = (key: DurationKey, fallback: number) =>
      passes.find((p) => p.key === key)?.price ?? fallback;

    return {
      ...CAFE_CONFIG,
      pricing: {
        pcHourly: findPrice('1hr', CAFE_CONFIG.pricing.pcHourly),
        pcThreeHour: findPrice('3hr', CAFE_CONFIG.pricing.pcThreeHour),
        pcFiveHour: findPrice('5hr', CAFE_CONFIG.pricing.pcFiveHour),
        consoleHourly,
        nightPass: findPrice('night', CAFE_CONFIG.pricing.nightPass),
      },
      galleryImages,
      reviews,
    };
  }, [passes, consoleHourly, galleryImages, reviews]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', activeTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, activeTheme);
    } catch {
      // Ignore storage write errors
    }
  }, [activeTheme]);

  const scrollToSeatSelector = () => {
    const el = document.getElementById('seat-selector');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleExitOwnerMode = async () => {
    await flushPendingWrites();
    setOwnerDemoMode(false);
    setSyncError(null);
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Failed to sign out of Firebase Auth:', error);
    }
  };

  const handleCheckAvailability = () => {
    setPinModalOpen(false);
    if (ownerDemoMode) {
      void handleExitOwnerMode();
    }
    setTimeout(() => scrollToSeatSelector(), 40);
  };

  const handleSelectZoneForBooking = (zone: ZoneType) => {
    if (ownerDemoMode) {
      void handleExitOwnerMode();
    }
    setBookingDraft((prev) => ({
      ...prev,
      zone,
      selectedSeats: prev.zone === zone ? prev.selectedSeats : [],
    }));
    setTimeout(() => scrollToSeatSelector(), 40);
  };

  const handleSelectPack = (duration: DurationKey) => {
    if (ownerDemoMode) {
      void handleExitOwnerMode();
    }
    setBookingDraft((prev) => ({
      ...prev,
      duration,
    }));
    setTimeout(() => scrollToSeatSelector(), 40);
  };

  const handleToggleSeatStatusDemo = (seatId: string) => {
    const nextSeats = seats.map((seat) =>
      seat.id === seatId ? { ...seat, status: getNextSeatStatus(seat.status) } : seat
    );
    setSeats(nextSeats);

    const updated = nextSeats.find((s) => s.id === seatId);
    if (updated && updated.status !== 'available') {
      setBookingDraft((prevDraft) => ({
        ...prevDraft,
        selectedSeats: prevDraft.selectedSeats.filter((id) => id !== seatId),
      }));
    }
    void persistToFirestore({ seats: nextSeats });
  };

  const handleResetDemoSeats = () => {
    const freshSeats = createInitialSeats(CAFE_CONFIG.totalPCs, CAFE_CONFIG.totalConsoles);
    setSeats(freshSeats);
    setBookingDraft((prev) => ({ ...prev, selectedSeats: [] }));
    void persistToFirestore({ seats: freshSeats });
  };

  const handleResetAllDemoData = () => {
    if (writeTimerRef.current) {
      clearTimeout(writeTimerRef.current);
      writeTimerRef.current = null;
    }
    pendingPatchRef.current = {};

    const defaultPayload: CafeFirestorePayload = {
      seats: createInitialSeats(CAFE_CONFIG.totalPCs, CAFE_CONFIG.totalConsoles),
      passes: createDefaultPasses(CAFE_CONFIG),
      consoleHourly: CAFE_CONFIG.pricing.consoleHourly,
      tournaments: INITIAL_TOURNAMENTS,
      menuItems: INITIAL_CAFE_MENU,
      galleryImages: CAFE_CONFIG.galleryImages,
      reviews: CAFE_CONFIG.reviews,
    };

    setSeats(defaultPayload.seats);
    setPasses(defaultPayload.passes);
    setConsoleHourly(defaultPayload.consoleHourly);
    setTournaments(defaultPayload.tournaments);
    setMenuItems(defaultPayload.menuItems);
    setGalleryImages(defaultPayload.galleryImages);
    setReviews(defaultPayload.reviews);
    setBookingDraft((prev) => ({
      ...prev,
      selectedSeats: [],
      snackCart: {},
    }));

    void persistToFirestore(defaultPayload);
  };

  const handleUpdatePass = (key: DurationKey, patch: Partial<PassPack>) => {
    const nextPasses = passes.map((pack) =>
      pack.key === key ? { ...pack, ...patch } : pack
    );
    setPasses(nextPasses);
    scheduleDebouncedWrite({ passes: nextPasses });
  };

  const handleUpdateConsoleHourly = (price: number) => {
    setConsoleHourly(price);
    scheduleDebouncedWrite({ consoleHourly: price });
  };

  const handleAddTournament = (item: Omit<TournamentItem, 'id'>) => {
    const newItem: TournamentItem = {
      ...item,
      id: `tour-${Date.now()}`,
    };
    const nextTournaments = [newItem, ...tournaments];
    setTournaments(nextTournaments);
    void persistToFirestore({ tournaments: nextTournaments });
  };

  const handleUpdateTournament = (id: string, patch: Partial<TournamentItem>) => {
    const nextTournaments = tournaments.map((t) =>
      t.id === id ? { ...t, ...patch } : t
    );
    setTournaments(nextTournaments);
    if ('status' in patch && Object.keys(patch).length === 1) {
      void persistToFirestore({ tournaments: nextTournaments });
    } else {
      scheduleDebouncedWrite({ tournaments: nextTournaments });
    }
  };

  const handleDeleteTournament = (id: string) => {
    const nextTournaments = tournaments.filter((t) => t.id !== id);
    setTournaments(nextTournaments);
    void persistToFirestore({ tournaments: nextTournaments });
  };

  const handleAddMenuItem = (item: Omit<MenuItem, 'id'>) => {
    const newItem: MenuItem = {
      ...item,
      id: `menu-${Date.now()}`,
    };
    const nextMenu = [newItem, ...menuItems];
    setMenuItems(nextMenu);
    void persistToFirestore({ menuItems: nextMenu });
  };

  const handleUpdateMenuItem = (id: string, patch: Partial<MenuItem>) => {
    const nextMenu = menuItems.map((m) => (m.id === id ? { ...m, ...patch } : m));
    setMenuItems(nextMenu);
    if (patch.inStock === false) {
      setBookingDraft((prev) => {
        const nextCart = { ...prev.snackCart };
        delete nextCart[id];
        return { ...prev, snackCart: nextCart };
      });
    }
    if ('inStock' in patch && Object.keys(patch).length === 1) {
      void persistToFirestore({ menuItems: nextMenu });
    } else {
      scheduleDebouncedWrite({ menuItems: nextMenu });
    }
  };

  const handleDeleteMenuItem = (id: string) => {
    const nextMenu = menuItems.filter((m) => m.id !== id);
    setMenuItems(nextMenu);
    setBookingDraft((prev) => {
      const nextCart = { ...prev.snackCart };
      delete nextCart[id];
      return { ...prev, snackCart: nextCart };
    });
    void persistToFirestore({ menuItems: nextMenu });
  };

  const handleAddGalleryImage = (item: Omit<GalleryImageItem, 'id'>) => {
    const newItem: GalleryImageItem = {
      ...item,
      id: `gal-${Date.now()}`,
    };
    const nextGallery = [newItem, ...galleryImages];
    setGalleryImages(nextGallery);
    void persistToFirestore({ galleryImages: nextGallery });
  };

  const handleDeleteGalleryImage = (id: string) => {
    const nextGallery = galleryImages.filter((img) => img.id !== id);
    setGalleryImages(nextGallery);
    void persistToFirestore({ galleryImages: nextGallery });
  };

  const handleAddReview = (item: Omit<GamerReviewItem, 'id'>) => {
    const newItem: GamerReviewItem = {
      ...item,
      id: `rev-${Date.now()}`,
    };
    const nextReviews = [newItem, ...reviews];
    setReviews(nextReviews);
    void persistToFirestore({ reviews: nextReviews });
  };

  const handleDeleteReview = (id: string) => {
    const nextReviews = reviews.filter((rev) => rev.id !== id);
    setReviews(nextReviews);
    void persistToFirestore({ reviews: nextReviews });
  };

  const handleChangeSnackQty = (itemId: string, delta: number) => {
    const target = menuItems.find((m) => m.id === itemId);
    if (!target || !target.inStock) return;

    setBookingDraft((prev) => {
      const current = prev.snackCart[itemId] ?? 0;
      const nextQty = Math.max(0, current + delta);
      const nextCart = { ...prev.snackCart };
      if (nextQty === 0) {
        delete nextCart[itemId];
      } else {
        nextCart[itemId] = nextQty;
      }
      return { ...prev, snackCart: nextCart };
    });
  };

  const handleRequestOwnerAction = () => {
    if (ownerDemoMode) {
      void handleExitOwnerMode();
      return;
    }
    setPinModalOpen(true);
  };

  const handlePinVerified = () => {
    setPinModalOpen(false);
    setOwnerDemoMode(true);
    setSyncError(null);
    setTimeout(() => scrollToSeatSelector(), 80);
  };

  return (
    <div
      data-theme={activeTheme}
      className="min-h-screen overflow-x-hidden transition-colors duration-200"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        color: 'var(--text-primary)',
      }}
    >
      {ownerDemoMode && (
        <div
          className="border-b px-4 py-2.5"
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--accent-primary-contrast)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-0 sm:px-2 lg:px-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <Cloud className="h-3.5 w-3.5 shrink-0" />
              <span>
                Staff / Owner Mode ({isSyncing ? 'Syncing live...' : 'Live Firebase Sync Active'}): Edit seats, pricing, tournaments, menu, gallery, or reviews.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleResetAllDemoData}
                className="inline-flex items-center gap-1.5 rounded-md bg-black/15 px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer hover:bg-black/25"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Demo Data</span>
              </button>
              <button
                type="button"
                onClick={() => void handleExitOwnerMode()}
                className="inline-flex items-center gap-1.5 rounded-md bg-black/25 px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer hover:bg-black/35"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Exit & Lock Staff Mode</span>
              </button>
            </div>
          </div>

          {syncError && (
            <div className="mx-auto mt-2 flex max-w-7xl items-center gap-2 rounded-md bg-black/25 px-3 py-1.5 text-xs font-medium">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{syncError}</span>
            </div>
          )}
        </div>
      )}

      <Navbar
        config={effectiveConfig}
        activeTheme={activeTheme}
        onChangeTheme={setActiveTheme}
        onCheckAvailability={handleCheckAvailability}
      />

      <main>
        <HeroSection config={effectiveConfig} />

        <ZonesShowcase
          config={effectiveConfig}
          onSelectZoneForBooking={handleSelectZoneForBooking}
        />

        <SeatBookingSection
          config={effectiveConfig}
          passes={passes}
          menuItems={menuItems}
          seats={seats}
          draft={bookingDraft}
          ownerDemoMode={ownerDemoMode}
          onUpdateDraft={setBookingDraft}
          onToggleSeatStatusDemo={handleToggleSeatStatusDemo}
          onResetDemoSeats={handleResetDemoSeats}
          onExitOwnerMode={() => void handleExitOwnerMode()}
        />

        <PricingSection
          config={effectiveConfig}
          passes={passes}
          selectedDuration={bookingDraft.duration}
          ownerDemoMode={ownerDemoMode}
          onSelectPack={handleSelectPack}
          onUpdatePass={handleUpdatePass}
          onUpdateConsoleHourly={handleUpdateConsoleHourly}
        />

        <TournamentsSection
          config={effectiveConfig}
          tournaments={tournaments}
          ownerDemoMode={ownerDemoMode}
          onAddTournament={handleAddTournament}
          onUpdateTournament={handleUpdateTournament}
          onDeleteTournament={handleDeleteTournament}
        />

        <MenuSection
          config={effectiveConfig}
          menuItems={menuItems}
          ownerDemoMode={ownerDemoMode}
          snackCart={bookingDraft.snackCart}
          onAddMenuItem={handleAddMenuItem}
          onUpdateMenuItem={handleUpdateMenuItem}
          onDeleteMenuItem={handleDeleteMenuItem}
          onChangeSnackQty={handleChangeSnackQty}
          onJumpToInquiry={() => {
            if (ownerDemoMode) {
              void handleExitOwnerMode();
            }
            setTimeout(() => scrollToSeatSelector(), 40);
          }}
        />

        <GalleryReviewsSection
          config={effectiveConfig}
          galleryImages={galleryImages}
          reviews={reviews}
          ownerDemoMode={ownerDemoMode}
          onAddGalleryImage={handleAddGalleryImage}
          onDeleteGalleryImage={handleDeleteGalleryImage}
          onAddReview={handleAddReview}
          onDeleteReview={handleDeleteReview}
        />
      </main>

      <FooterSection
        config={effectiveConfig}
        ownerDemoMode={ownerDemoMode}
        onRequestOwnerAction={handleRequestOwnerAction}
      />

      <StaffPinModal
        isOpen={pinModalOpen}
        expectedPin={CAFE_CONFIG.ownerPin}
        onClose={() => setPinModalOpen(false)}
        onSuccess={handlePinVerified}
      />
    </div>
  );
}
