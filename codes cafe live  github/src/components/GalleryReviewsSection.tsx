import {
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import type { CafeConfig, GalleryImageItem, GamerReviewItem } from '../types/cafe';

interface GalleryReviewsSectionProps {
  config: CafeConfig;
  galleryImages: GalleryImageItem[];
  reviews: GamerReviewItem[];
  ownerDemoMode: boolean;
  onAddGalleryImage: (item: Omit<GalleryImageItem, 'id'>) => void;
  onDeleteGalleryImage: (id: string) => void;
  onAddReview: (item: Omit<GamerReviewItem, 'id'>) => void;
  onDeleteReview: (id: string) => void;
}

export function GalleryReviewsSection({
  config,
  galleryImages,
  reviews,
  ownerDemoMode,
  onAddGalleryImage,
  onDeleteGalleryImage,
  onAddReview,
  onDeleteReview,
}: GalleryReviewsSectionProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  // Owner gallery form state
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoCaption, setPhotoCaption] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Owner review form state
  const [reviewerName, setReviewerName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewGame, setReviewGame] = useState('Valorant');
  const [reviewQuote, setReviewQuote] = useState('');

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null || galleryImages.length === 0
            ? null
            : (prev + 1) % galleryImages.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null || galleryImages.length === 0
            ? null
            : (prev - 1 + galleryImages.length) % galleryImages.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, galleryImages.length]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (JPG, PNG, WebP).');
      e.target.value = '';
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const maxWidth = 1000;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetWidth = Math.max(1, Math.round(img.width * scale));
        const targetHeight = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('Canvas 2D context unavailable');
        }

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.72);
        setPhotoUrl(compressedDataUrl);

        if (!photoCaption.trim()) {
          const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
          setPhotoCaption(cleanName);
        }
      } catch {
        setUploadError('Could not process that image. Try another photo or paste a URL.');
      } finally {
        URL.revokeObjectURL(objectUrl);
        e.target.value = '';
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      e.target.value = '';
      setUploadError('Could not read that image file. Try another image or paste a URL.');
    };

    img.src = objectUrl;
  };

  const handleAddPhoto = (e: FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    if (!photoUrl.trim()) {
      setUploadError('Paste an image URL or upload a local photo first.');
      return;
    }
    onAddGalleryImage({
      url: photoUrl.trim(),
      caption: photoCaption.trim() || `${config.cafeName} Arena`,
    });
    setPhotoUrl('');
    setPhotoCaption('');
  };

  const handleAddReview = (e: FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewQuote.trim()) return;

    onAddReview({
      name: reviewerName.trim(),
      rating: Math.min(5, Math.max(1, reviewRating)),
      game: reviewGame.trim() || 'Competitive Gaming',
      quote: reviewQuote.trim(),
    });

    setReviewerName('');
    setReviewRating(5);
    setReviewGame('Valorant');
    setReviewQuote('');
  };

  const activeLightboxItem =
    lightboxIndex !== null && galleryImages[lightboxIndex]
      ? galleryImages[lightboxIndex]
      : null;

  return (
    <section
      id="gallery"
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
              06. Inside the Arena
            </p>
            <h2
              className="font-display text-balance mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ color: 'var(--text-primary)' }}
            >
              {ownerDemoMode
                ? 'Manage arena gallery photos & gamer reviews'
                : 'Photo gallery & player reviews from the floor'}
            </h2>
          </div>

          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Click any photo to inspect full screen
          </p>
        </div>

        {/* Owner Mode: Add Gallery Photo Form */}
        {ownerDemoMode && (
          <form
            onSubmit={handleAddPhoto}
            className="mt-8 rounded-xl border p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
            }}
          >
            <p
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--accent-primary)' }}
            >
              + Add Gallery Photo (Paste URL or Upload Local Image)
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
              <input
                type="text"
                placeholder="Paste image URL (https://... or /src/...)"
                value={photoUrl.startsWith('data:') ? 'Local image loaded ✓' : photoUrl}
                onChange={(e) => {
                  setUploadError(null);
                  setPhotoUrl(e.target.value);
                }}
                className="rounded-lg border px-3 py-2 text-xs outline-none lg:col-span-4"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />

              <label
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer lg:col-span-3"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <Upload className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
                <span>Choose Local File</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>

              <input
                type="text"
                placeholder="Caption (e.g. Main 16-PC Esports Row)"
                value={photoCaption}
                onChange={(e) => setPhotoCaption(e.target.value)}
                className="rounded-lg border px-3 py-2 text-xs outline-none lg:col-span-3"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />

              <button
                type="submit"
                className="btn-glow inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer lg:col-span-2"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-contrast)',
                }}
              >
                <Plus className="h-4 w-4" />
                <span>Add Photo</span>
              </button>
            </div>

            {uploadError && (
              <p className="mt-2.5 text-xs" style={{ color: 'var(--status-error-text)' }}>
                {uploadError}
              </p>
            )}
          </form>
        )}

        {/* Photo Gallery Grid */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {galleryImages.map((photo, index) => {
            const isBroken = brokenImages[photo.id];
            return (
              <div
                key={photo.id}
                className="group relative overflow-hidden rounded-xl border"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: ownerDemoMode
                    ? 'var(--border-strong)'
                    : 'var(--border-subtle)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ outlineColor: 'var(--accent-primary)' }}
                  aria-label={`View larger photo: ${photo.caption}`}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden">
                    {!isBroken ? (
                      <img
                        src={photo.url}
                        alt={photo.caption}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [photo.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div
                        className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center"
                        style={{ backgroundColor: 'var(--bg-elevated)' }}
                      >
                        <ImageIcon
                          className="h-8 w-8"
                          style={{ color: 'var(--accent-primary)' }}
                        />
                        <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                          {photo.caption}
                        </span>
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent"
                    />
                    <p className="absolute right-4 bottom-3 left-4 text-sm font-semibold text-white">
                      {photo.caption}
                    </p>
                  </div>
                </button>

                {ownerDemoMode && (
                  <button
                    type="button"
                    onClick={() => onDeleteGalleryImage(photo.id)}
                    aria-label={`Delete photo ${photo.caption}`}
                    className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-lg border bg-black/70 text-white cursor-pointer hover:bg-rose-600"
                    style={{ borderColor: 'rgba(255,255,255,0.25)' }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Gamer Reviews Subsection */}
        <div
          className="mt-14 border-t pt-12"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3
              className="font-display text-2xl font-bold sm:text-3xl"
              style={{ color: 'var(--text-primary)' }}
            >
              What Local Players Say
            </h3>
            <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              {reviews.length} Verified Cafe Reviews
            </span>
          </div>

          {/* Owner Mode: Add Gamer Review Form */}
          {ownerDemoMode && (
            <form
              onSubmit={handleAddReview}
              className="mt-6 rounded-xl border p-5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
              }}
            >
              <p
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--accent-primary)' }}
              >
                + Add Gamer Review
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
                <input
                  type="text"
                  required
                  placeholder="Reviewer Name"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  className="rounded-lg border px-3 py-2 text-xs outline-none lg:col-span-3"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
                <select
                  aria-label="Star rating"
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="rounded-lg border px-3 py-2 text-xs outline-none lg:col-span-2"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <option value={5}>5 Stars</option>
                  <option value={4}>4 Stars</option>
                  <option value={3}>3 Stars</option>
                  <option value={2}>2 Stars</option>
                  <option value={1}>1 Star</option>
                </select>
                <input
                  type="text"
                  placeholder="Favorite Game (e.g. Valorant)"
                  value={reviewGame}
                  onChange={(e) => setReviewGame(e.target.value)}
                  className="rounded-lg border px-3 py-2 text-xs outline-none lg:col-span-2"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
                <input
                  type="text"
                  required
                  placeholder="Short review quote..."
                  value={reviewQuote}
                  onChange={(e) => setReviewQuote(e.target.value)}
                  className="rounded-lg border px-3 py-2 text-xs outline-none lg:col-span-3"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
                <button
                  type="submit"
                  className="btn-glow inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer lg:col-span-2"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-contrast)',
                  }}
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Review</span>
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="surface-hover flex flex-col justify-between rounded-xl border p-6"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: ownerDemoMode
                    ? 'var(--border-strong)'
                    : 'var(--border-subtle)',
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="flex items-center gap-1"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }, (_, idx) => {
                        const filled = idx < review.rating;
                        return (
                          <Star
                            key={idx}
                            className="h-4 w-4"
                            fill={filled ? 'var(--accent-primary)' : 'transparent'}
                            style={{
                              color: filled ? 'var(--accent-primary)' : 'var(--text-muted)',
                            }}
                          />
                        );
                      })}
                    </div>

                    {ownerDemoMode && (
                      <button
                        type="button"
                        onClick={() => onDeleteReview(review.id)}
                        aria-label={`Delete review by ${review.name}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border cursor-pointer"
                        style={{
                          borderColor: 'var(--status-error-border)',
                          backgroundColor: 'var(--status-error-bg)',
                          color: 'var(--status-error-text)',
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <p
                    className="mt-4 text-sm leading-relaxed"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>

                <div
                  className="mt-5 flex items-center justify-between gap-2 border-t pt-3 text-xs"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {review.name}
                  </span>
                  <span style={{ color: 'var(--text-muted)' }}>{review.game}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Click-to-Enlarge Photo Lightbox Modal */}
      {activeLightboxItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.caption}
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-xl border bg-black shadow-2xl"
            style={{ borderColor: 'rgba(255,255,255,0.2)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close photo preview"
              className="absolute top-3 right-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-black/70 text-white cursor-pointer hover:bg-black"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative flex max-h-[75vh] items-center justify-center bg-black">
              <img
                src={activeLightboxItem.url}
                alt={activeLightboxItem.caption}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-full object-contain"
              />

              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + galleryImages.length) % galleryImages.length
                      )
                    }
                    aria-label="Previous photo"
                    className="absolute left-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/65 text-white cursor-pointer hover:bg-black"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % galleryImages.length)
                    }
                    aria-label="Next photo"
                    className="absolute right-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/65 text-white cursor-pointer hover:bg-black"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-white/10 bg-zinc-950 px-5 py-3.5 text-sm text-white">
              <span className="font-medium">{activeLightboxItem.caption}</span>
              <span className="font-mono-tabular text-xs text-zinc-400">
                {lightboxIndex + 1} / {galleryImages.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
