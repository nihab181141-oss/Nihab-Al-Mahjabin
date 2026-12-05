import { useEffect, useRef, useState } from 'react';

interface LiveWebPreviewProps {
  title: string;
  url: string;
  posterSrc?: string;
  fallbackLogoPath?: string;
  allowLiveIframe?: boolean;
  eager?: boolean;
}

const VIRTUAL_WIDTH = 1280;
const VIRTUAL_HEIGHT = 800;

export function LiveWebPreview({
  title,
  url,
  posterSrc,
  fallbackLogoPath,
  allowLiveIframe = true,
  eager = false,
}: LiveWebPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [posterError, setPosterError] = useState(false);
  const [shouldMountIframe, setShouldMountIframe] = useState(false);
  const [iframeReady, setIframeReady] = useState(false);
  const [scale, setScale] = useState(0.28);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const width = el.clientWidth;
      if (width > 0) {
        setScale(width / VIRTUAL_WIDTH);
      }
    };

    updateScale();

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!allowLiveIframe) return;
    const el = containerRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldMountIframe(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldMountIframe(true);
          io.disconnect();
        }
      },
      { rootMargin: '320px 0px' }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [allowLiveIframe]);

  const resolvedPoster =
    posterSrc ||
    `https://api.microlink.io/?url=${encodeURIComponent(
      url
    )}&screenshot=true&meta=false&embed=screenshot.url`;

  return (
    <div
      ref={containerRef}
      className="relative aspect-[16/10] w-full overflow-hidden bg-[#EDF4F7] flex items-center justify-center"
    >
      <div className="relative h-full w-full transition-transform duration-500 group-hover:scale-[1.03]">
        {/* Layer 1: Ultra-fast 0ms WebP poster so frame never flashes blank */}
        {!posterError ? (
          <img
            src={resolvedPoster}
            alt={`${title} live web preview`}
            width={800}
            height={500}
            loading={eager ? 'eager' : 'lazy'}
            fetchPriority={eager ? 'high' : 'auto'}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setPosterError(true)}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center gap-2">
            {fallbackLogoPath && (
              <img
                src={fallbackLogoPath}
                alt=""
                className="h-12 w-auto max-w-[140px] object-contain"
              />
            )}
            <span className="font-[family-name:var(--font-heading)] text-[15px] font-bold text-[#111318]">
              {title}
            </span>
            <span className="text-[12px] text-[#687580]">Click to open live website →</span>
          </div>
        )}

        {/* Layer 2: Real-time live scaled desktop website when embeddable */}
        {allowLiveIframe && shouldMountIframe && (
          <iframe
            src={url}
            title={`${title} live real-time preview`}
            aria-hidden="true"
            tabIndex={-1}
            loading="lazy"
            sandbox="allow-scripts allow-same-origin"
            referrerPolicy="no-referrer"
            onLoad={() => {
              window.setTimeout(() => setIframeReady(true), 280);
            }}
            style={{
              width: `${VIRTUAL_WIDTH}px`,
              height: `${VIRTUAL_HEIGHT}px`,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
            className={`pointer-events-none select-none absolute top-0 left-0 border-0 bg-white transition-opacity duration-300 ${
              iframeReady ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}
      </div>
    </div>
  );
}
