import { ArrowRight, Camera } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { CURATED_HIGHLIGHT_FRAMES } from '../data/photographyHighlights';
import {
  fetchCategoriesOnce,
  fetchPhotosOnce,
  type PhotoCategory,
  type PhotoEntry,
} from '../lib/photographyService';
import { FadeIn } from './EditorialMotion';

interface PhotographyShowcaseSectionProps {
  onNavigatePhotography: () => void;
}

interface HighlightCardData {
  id: string;
  title: string;
  categoryLabel: string;
  imageUrl: string;
}

function HighlightFrameCard({
  item,
  index,
  onClick,
}: {
  item: HighlightCardData;
  index: number;
  onClick: () => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <motion.a
      href="/photography"
      onClick={(e) => {
        e.preventDefault();
        onClick();
      }}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px', amount: 0.15 }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      className={`group relative block overflow-hidden rounded-[20px] border border-white/35 bg-[#EDF4F7] shadow-[0_12px_30px_-14px_rgba(12,45,72,0.22)] transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0c2d48] ${
        index === 0 ? 'sm:col-span-2 lg:col-span-2 aspect-[16/10]' : 'aspect-[4/3]'
      }`}
    >
      {!failed ? (
        <>
          {!loaded && (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-br from-[#DCEAF1] to-[#EDF4F7]"
            />
          )}
          <img
            src={item.imageUrl}
            alt={`${item.title} — ${item.categoryLabel} photograph`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-[1.03] ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#DCEAF1] to-[#EDF4F7] p-5 text-center">
          <Camera className="h-6 w-6 text-[#0c2d48]/70" aria-hidden="true" />
          <span className="text-[13px] font-semibold text-[#111318]">{item.title}</span>
        </div>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111318]/85 via-[#111318]/25 to-transparent opacity-90 transition-opacity duration-300 group-hover:opacity-100"
      />

      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-left">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white/80">
          {item.categoryLabel}
        </p>
        <h3 className="mt-1 font-[family-name:var(--font-heading)] text-[16px] sm:text-[18px] leading-snug font-bold text-white line-clamp-2">
          {item.title}
        </h3>
      </div>
    </motion.a>
  );
}

export function PhotographyShowcaseSection({
  onNavigatePhotography,
}: PhotographyShowcaseSectionProps) {
  const [livePhotos, setLivePhotos] = useState<PhotoEntry[]>([]);
  const [categories, setCategories] = useState<PhotoCategory[]>([]);

  useEffect(() => {
    let active = true;
    Promise.all([fetchPhotosOnce(4), fetchCategoriesOnce()])
      .then(([photos, cats]) => {
        if (!active) return;
        setLivePhotos(photos);
        setCategories(cats);
      })
      .catch(() => {
        // Silently retain curated visual highlights if Firestore is temporarily unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const categoryNameById = new Map(categories.map((cat) => [cat.id, cat.name]));

  const highlights: HighlightCardData[] =
    livePhotos.length > 0
      ? livePhotos.slice(0, 4).map((photo) => ({
          id: photo.id,
          title: photo.title,
          categoryLabel: categoryNameById.get(photo.categoryId) || 'Photography',
          imageUrl: photo.imageUrl,
        }))
      : CURATED_HIGHLIGHT_FRAMES.map((frame) => ({
          id: frame.id,
          title: frame.title,
          categoryLabel: frame.categoryLabel,
          imageUrl: frame.imageUrl,
        }));

  return (
    <section
      id="photography"
      aria-labelledby="photography-heading"
      className="mx-auto max-w-[1200px] px-4 py-16 sm:px-7 sm:py-22 lg:px-10 lg:py-28"
    >
      <div className="glass-card-sheen rounded-[24px] sm:rounded-[30px] border border-white/25 bg-white/12 backdrop-blur-md p-5 sm:p-8 lg:p-11 shadow-[0_18px_44px_-24px_rgba(12,45,72,0.25)]">
        <FadeIn className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 text-[11.5px] tracking-[0.16em] sm:text-[12.5px] sm:tracking-[0.2em] font-bold uppercase text-[#0c2d48]">
              <span className="h-[2px] w-6 rounded-full bg-[#0c2d48]" aria-hidden="true" />
              <span>Creative Lens · Personal Hobby</span>
            </div>
            <h2
              id="photography-heading"
              className="mt-4 font-[family-name:var(--font-heading)] text-[28px] min-[380px]:text-[32px] leading-[1.15] font-extrabold tracking-[-0.025em] text-[#111318] sm:text-[42px] sm:leading-[1.1] sm:tracking-[-0.03em] lg:text-[46px] [text-wrap:balance]"
            >
              Capturing the world{' '}
              <span className="font-[family-name:var(--font-accent)] italic font-semibold text-[#0c2d48]">
                beyond the screen
              </span>
              .
            </h2>
            <p className="mt-3.5 text-[15px] leading-[1.72] font-medium text-[#111318]/85 sm:text-[16.5px] sm:leading-[1.78]">
              Outside building software and leading ventures, photography is how I slow down and observe. I love photographing quiet moments across nature, architecture, birds, animals, and everyday street scenes.
            </p>
          </div>

          <div className="shrink-0">
            <a
              href="/photography"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePhotography();
              }}
              className="group inline-flex h-[48px] sm:h-[50px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-full bg-[#111318] px-6 sm:px-7 text-[14.5px] font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_12px_28px_-10px_rgba(17,19,24,0.45)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#1f242d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111318]"
            >
              <Camera className="h-4 w-4 text-white/90" aria-hidden="true" />
              <span>Explore My Photography</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </FadeIn>

        <div className="mt-8 sm:mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
          {highlights.map((item, idx) => (
            <HighlightFrameCard
              key={item.id}
              item={item}
              index={idx}
              onClick={onNavigatePhotography}
            />
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/25 pt-5 text-[13px] font-medium text-[#111318]/80">
          <span>Nature · Architecture · Birds &amp; Wildlife · Street Stories</span>
          <a
            href="/photography"
            onClick={(e) => {
              e.preventDefault();
              onNavigatePhotography();
            }}
            className="font-semibold text-[#0c2d48] hover:underline underline-offset-4"
          >
            Open full photography gallery →
          </a>
        </div>
      </div>
    </section>
  );
}
