import { ArrowLeft, Camera, ChevronLeft, ChevronRight, Lock, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { BRAND } from '../data/portfolio';
import {
  subscribePhotographyGallery,
  type PhotoCategory,
  type PhotoEntry,
} from '../lib/photographyService';
import { SeoHead } from './SeoHead';

interface PhotographyPageProps {
  onNavigateHome: (sectionId?: string) => void;
  onNavigateAdmin: () => void;
}

function formatPhotoDate(photo: PhotoEntry): string {
  if (photo.capturedDate) {
    const parsed = new Date(`${photo.capturedDate}T00:00:00`);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    }
    return photo.capturedDate;
  }
  if (photo.createdAt) {
    return photo.createdAt.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
  return '';
}

function GalleryPhotoCard({
  photo,
  categoryName,
  onOpen,
}: {
  photo: PhotoEntry;
  categoryName: string;
  onOpen: () => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const formattedDate = formatPhotoDate(photo);

  return (
    <article className="break-inside-avoid">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`View photograph: ${photo.title}`}
        className="group relative block w-full overflow-hidden rounded-[22px] border border-white/35 bg-white/15 backdrop-blur-md text-left shadow-[0_14px_34px_-18px_rgba(12,45,72,0.28)] transition-all duration-300 hover:-translate-y-1 hover:border-white/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0c2d48] cursor-pointer"
      >
        <div className="relative w-full overflow-hidden bg-[#DCEAF1]">
          {!failed ? (
            <>
              {!loaded && <div className="aspect-[4/3] w-full animate-pulse bg-[#DCEAF1]" />}
              <img
                src={photo.imageUrl}
                alt={photo.description ? `${photo.title} — ${photo.description}` : photo.title}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onLoad={() => setLoaded(true)}
                onError={() => setFailed(true)}
                className={`block w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
                  loaded ? 'opacity-100' : 'opacity-0 absolute inset-0'
                }`}
              />
            </>
          ) : (
            <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 p-6 text-center bg-gradient-to-br from-[#DCEAF1] to-[#EDF4F7]">
              <Camera className="h-7 w-7 text-[#0c2d48]/70" aria-hidden="true" />
              <span className="text-[13.5px] font-semibold text-[#111318]">{photo.title}</span>
              <span className="text-[12px] text-[#475569]">Image unavailable</span>
            </div>
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111318]/85 via-[#111318]/20 to-transparent opacity-80 sm:opacity-0 transition-opacity duration-300 sm:group-hover:opacity-100"
          />

          <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 sm:p-5 opacity-100 sm:opacity-0 sm:translate-y-1.5 transition-all duration-300 sm:group-hover:opacity-100 sm:group-hover:translate-y-0">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-semibold text-white/85">
              <span>{categoryName}</span>
              {formattedDate && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{formattedDate}</span>
                </>
              )}
            </div>
            <h2 className="mt-1 font-[family-name:var(--font-heading)] text-[17px] font-bold leading-snug text-white">
              {photo.title}
            </h2>
          </div>
        </div>

        {photo.description && (
          <div className="border-t border-white/25 bg-white/65 px-4 py-3 sm:px-5 sm:py-3.5">
            <div className="flex items-center justify-between gap-2 text-[11.5px] font-semibold text-[#0c2d48]">
              <span>{categoryName}</span>
              {formattedDate && <span className="font-mono tabular-nums text-[#475569]">{formattedDate}</span>}
            </div>
            <p className="mt-1 font-[family-name:var(--font-heading)] text-[15px] font-bold text-[#111318]">
              {photo.title}
            </p>
            <p className="mt-1 text-[13px] leading-[1.55] text-[#475569] line-clamp-2">
              {photo.description}
            </p>
          </div>
        )}
      </button>
    </article>
  );
}

export function PhotographyPage({ onNavigateHome, onNavigateAdmin }: PhotographyPageProps) {
  const [categories, setCategories] = useState<PhotoCategory[]>([]);
  const [photos, setPhotos] = useState<PhotoEntry[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    setLoadError(null);
    let catsLoaded = false;
    let photosLoaded = false;

    const markReady = () => {
      if (catsLoaded && photosLoaded) {
        setLoading(false);
      }
    };

    const unsubscribe = subscribePhotographyGallery(
      (nextCats) => {
        setCategories(nextCats);
        catsLoaded = true;
        markReady();
      },
      (nextPhotos) => {
        setPhotos(nextPhotos);
        photosLoaded = true;
        markReady();
      },
      () => {
        setLoadError('Unable to load the photography gallery right now. Please try refreshing.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const categoryNameById = useMemo(
    () => new Map(categories.map((cat) => [cat.id, cat.name])),
    [categories]
  );

  const countByCategoryId = useMemo(() => {
    const counts = new Map<string, number>();
    for (const photo of photos) {
      counts.set(photo.categoryId, (counts.get(photo.categoryId) ?? 0) + 1);
    }
    return counts;
  }, [photos]);

  useEffect(() => {
    if (
      selectedCategoryId !== 'all' &&
      categories.length > 0 &&
      !categories.some((cat) => cat.id === selectedCategoryId)
    ) {
      setSelectedCategoryId('all');
    }
  }, [categories, selectedCategoryId]);

  const filteredPhotos = useMemo(() => {
    if (selectedCategoryId === 'all') return photos;
    return photos.filter((photo) => photo.categoryId === selectedCategoryId);
  }, [photos, selectedCategoryId]);

  const activeLightboxPhoto =
    lightboxIndex !== null && lightboxIndex >= 0 && lightboxIndex < filteredPhotos.length
      ? filteredPhotos[lightboxIndex]
      : null;

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const showPrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || filteredPhotos.length === 0) return null;
      return (prev - 1 + filteredPhotos.length) % filteredPhotos.length;
    });
  }, [filteredPhotos.length]);

  const showNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || filteredPhotos.length === 0) return null;
      return (prev + 1) % filteredPhotos.length;
    });
  }, [filteredPhotos.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  return (
    <>
      <SeoHead
        title={`Photography | ${BRAND.name}`}
        description="Photography is my way of observing the world — personal frames of nature, architecture, wildlife, birds, and everyday street details by Nihab Al Mahjabin."
        path="/photography"
        type="profile"
      />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <div className="mx-auto max-w-[1200px] px-4 pt-10 pb-20 sm:px-7 sm:pt-14 sm:pb-24 lg:px-10">
          {/* Editorial Intro Header */}
          <div className="max-w-3xl">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#0c2d48] hover:underline underline-offset-4"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Portfolio</span>
            </a>

            <div className="mt-6 inline-flex items-center gap-2.5 text-[11.5px] tracking-[0.16em] sm:text-[12.5px] sm:tracking-[0.2em] font-bold uppercase text-[#0c2d48]">
              <span className="h-[2px] w-6 rounded-full bg-[#0c2d48]" aria-hidden="true" />
              <span>Personal Photography</span>
            </div>

            <h1 className="mt-4 font-[family-name:var(--font-heading)] text-[32px] min-[380px]:text-[36px] leading-[1.1] font-extrabold tracking-[-0.03em] text-[#111318] sm:text-[48px] lg:text-[56px] [text-wrap:balance]">
              Observing the world{' '}
              <span className="font-[family-name:var(--font-accent)] italic font-semibold text-[#0c2d48]">
                through quiet frames
              </span>
              .
            </h1>

            <p className="mt-4 text-[16px] leading-[1.75] font-medium text-[#111318]/85 sm:text-[18px] sm:leading-[1.8]">
              &ldquo;Photography is my way of observing the world. I love capturing moments, exploring details, and finding beauty in ordinary things.&rdquo;
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-semibold text-[#0c2d48] tabular-nums">
              <span>{photos.length} Photographs</span>
              <span aria-hidden="true">·</span>
              <span>{categories.length} Categories</span>
              <span aria-hidden="true">·</span>
              <span>Personal Hobby Archive</span>
            </div>
          </div>

          {/* Dynamic Category Navigation */}
          <div className="mt-9 sm:mt-11">
            {loading ? (
              <div className="flex flex-wrap gap-2.5" aria-label="Loading categories">
                {[1, 2, 3, 4, 5].map((n) => (
                  <div
                    key={n}
                    className="h-10 w-28 animate-pulse rounded-xl bg-white/40"
                  />
                ))}
              </div>
            ) : categories.length > 0 ? (
              <div
                role="tablist"
                aria-label="Filter photographs by category"
                className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/30 bg-white/20 backdrop-blur-md p-1.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedCategoryId === 'all'}
                  onClick={() => setSelectedCategoryId('all')}
                  className={`min-h-[40px] rounded-xl px-4 py-2 text-[13.5px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer tabular-nums ${
                    selectedCategoryId === 'all'
                      ? 'bg-[#111318] text-white shadow-sm'
                      : 'text-[#111318]/85 hover:bg-white/55 hover:text-[#0c2d48]'
                  }`}
                >
                  All ({photos.length})
                </button>

                {categories.map((category) => {
                  const isActive = selectedCategoryId === category.id;
                  const count = countByCategoryId.get(category.id) ?? 0;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategoryId(category.id)}
                      className={`min-h-[40px] rounded-xl px-4 py-2 text-[13.5px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer tabular-nums ${
                        isActive
                          ? 'bg-[#111318] text-white shadow-sm'
                          : 'text-[#111318]/85 hover:bg-white/55 hover:text-[#0c2d48]'
                      }`}
                    >
                      {category.name} ({count})
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          {/* Gallery Content */}
          <div className="mt-8 sm:mt-10">
            {loadError ? (
              <div className="glass-card-sheen rounded-[24px] border border-white/30 bg-white/60 backdrop-blur-md p-8 text-center">
                <p className="text-[15px] font-semibold text-[#111318]">{loadError}</p>
              </div>
            ) : loading ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <div
                    key={item}
                    className="aspect-[4/3] animate-pulse rounded-[22px] border border-white/25 bg-white/30"
                  />
                ))}
              </div>
            ) : filteredPhotos.length === 0 ? (
              <div className="glass-card-sheen rounded-[24px] sm:rounded-[28px] border border-white/30 bg-white/25 backdrop-blur-md p-8 sm:p-12 text-center shadow-[0_14px_36px_-22px_rgba(12,45,72,0.25)]">
                <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/60 text-[#0c2d48]">
                  <Camera className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="mt-4 font-[family-name:var(--font-heading)] text-[22px] sm:text-[26px] font-extrabold text-[#111318]">
                  {selectedCategoryId === 'all'
                    ? 'Gallery Ready for First Photographs'
                    : `No photographs in "${categoryNameById.get(selectedCategoryId) || 'this category'}" yet`}
                </h2>
                <p className="mx-auto mt-2.5 max-w-lg text-[14.5px] sm:text-[15.5px] leading-[1.7] font-medium text-[#111318]/80">
                  {selectedCategoryId === 'all'
                    ? 'New photographs and dynamic categories published from the private admin portal appear here automatically.'
                    : 'Switch to another category or view all published frames.'}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  {selectedCategoryId !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setSelectedCategoryId('all')}
                      className="inline-flex h-[44px] items-center justify-center rounded-full bg-[#111318] px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#1f242d] cursor-pointer"
                    >
                      View All Photographs
                    </button>
                  )}
                  <a
                    href="/admin/photography"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateAdmin();
                    }}
                    className="inline-flex h-[44px] items-center justify-center gap-2 rounded-full border border-white/45 bg-white/70 px-5 text-[14px] font-semibold text-[#0c2d48] transition-colors hover:bg-white"
                  >
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Owner Admin Portal</span>
                  </a>
                </div>
              </div>
            ) : (
              <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
                {filteredPhotos.map((photo, index) => (
                  <GalleryPhotoCard
                    key={photo.id}
                    photo={photo}
                    categoryName={categoryNameById.get(photo.categoryId) || 'Photography'}
                    onOpen={() => setLightboxIndex(index)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Discreet Owner Portal Access */}
          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/25 pt-6 text-[13px] font-medium text-[#111318]/75">
            <span>All photographs captured and curated by {BRAND.name}.</span>
            <a
              href="/admin/photography"
              onClick={(e) => {
                e.preventDefault();
                onNavigateAdmin();
              }}
              className="inline-flex items-center gap-1.5 font-semibold text-[#0c2d48] hover:underline underline-offset-4"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Manage Collection</span>
            </a>
          </div>
        </div>
      </main>

      {/* Fullscreen Lightbox Viewer */}
      <AnimatePresence>
        {activeLightboxPhoto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activeLightboxPhoto.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeLightbox}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[#08131d]/94 backdrop-blur-lg p-4 sm:p-6 lg:p-8"
          >
            <div
              className="flex items-center justify-between gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="min-w-0">
                <p className="font-mono text-[12px] font-semibold text-white/75 tabular-nums">
                  {categoryNameById.get(activeLightboxPhoto.categoryId) || 'Photography'}
                  {formatPhotoDate(activeLightboxPhoto)
                    ? ` · ${formatPhotoDate(activeLightboxPhoto)}`
                    : ''}
                  {filteredPhotos.length > 1
                    ? ` · ${(lightboxIndex ?? 0) + 1} / ${filteredPhotos.length}`
                    : ''}
                </p>
              </div>

              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close full-screen viewer"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              className="relative my-auto flex flex-1 items-center justify-center overflow-hidden py-4"
              onClick={(e) => e.stopPropagation()}
            >
              {filteredPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={showPrev}
                  aria-label="Previous photograph"
                  className="absolute left-1 sm:left-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#08131d]/70 text-white backdrop-blur-sm transition-colors hover:bg-white/20 cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              <motion.img
                key={activeLightboxPhoto.id}
                src={activeLightboxPhoto.imageUrl}
                alt={activeLightboxPhoto.title}
                referrerPolicy="no-referrer"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22 }}
                className="max-h-[70vh] sm:max-h-[76vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
              />

              {filteredPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Next photograph"
                  className="absolute right-1 sm:right-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#08131d]/70 text-white backdrop-blur-sm transition-colors hover:bg-white/20 cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>

            <div
              className="mx-auto w-full max-w-3xl text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="font-[family-name:var(--font-heading)] text-[20px] sm:text-[24px] font-bold text-white">
                {activeLightboxPhoto.title}
              </h2>
              {activeLightboxPhoto.description && (
                <p className="mt-1.5 text-[14px] sm:text-[15px] leading-relaxed text-white/80">
                  {activeLightboxPhoto.description}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
