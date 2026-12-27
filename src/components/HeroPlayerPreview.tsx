"use client";

import { useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "./Icons";
import { useLanguage } from "./LanguageProvider";

interface SlideMeta {
  src: string;
  width: number;
  height: number;
  portrait: boolean;
}

const SLIDE_MEDIA: SlideMeta[] = [
  {
    src: "/screenshots/01-desktop-home.jpg",
    width: 1600,
    height: 835,
    portrait: false,
  },
  {
    src: "/screenshots/02-desktop-lyrics.jpg",
    width: 2000,
    height: 1125,
    portrait: false,
  },
  {
    src: "/screenshots/03-desktop-ambient.jpg",
    width: 2000,
    height: 1125,
    portrait: false,
  },
  {
    src: "/screenshots/04-mobile-player.jpg",
    width: 500,
    height: 881,
    portrait: true,
  },
  {
    src: "/screenshots/05-mobile-lyrics.jpg",
    width: 501,
    height: 879,
    portrait: true,
  },
];

const SWIPE_THRESHOLD_PX = 40;

export function HeroPlayerPreview() {
  const { t } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startXRef = useRef<number | null>(null);

  const count = SLIDE_MEDIA.length;
  const currentSlide = t.player.slides[activeIndex];

  const goTo = (index: number) => {
    setActiveIndex(((index % count) + count) % count);
  };

  const handlePrev = () => goTo(activeIndex - 1);
  const handleNext = () => goTo(activeIndex + 1);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    startXRef.current = e.clientX;
    setIsDragging(true);
    setDragOffset(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || startXRef.current === null) return;
    setDragOffset(e.clientX - startXRef.current);
  };

  const finishDrag = (clientX?: number) => {
    if (!isDragging || startXRef.current === null) return;
    const delta =
      typeof clientX === "number" ? clientX - startXRef.current : dragOffset;
    if (delta <= -SWIPE_THRESHOLD_PX) {
      handleNext();
    } else if (delta >= SWIPE_THRESHOLD_PX) {
      handlePrev();
    }
    startXRef.current = null;
    setIsDragging(false);
    setDragOffset(0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNext();
    }
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={t.player.carouselLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="player-shadow overflow-hidden rounded-[8px] border border-hairline bg-panel"
    >
      {/* Fixed 16:9 stage prevents layout shift between landscape desktop and portrait mobile slides */}
      <div
        className={`relative aspect-[16/9] w-full overflow-hidden bg-[#0D0F13] select-none touch-pan-y ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishDrag(e.clientX)}
        onPointerCancel={() => finishDrag()}
        onPointerLeave={() => {
          if (isDragging) finishDrag();
        }}
      >
        <div
          className={`flex h-full w-full ${
            isDragging ? "" : "transition-transform duration-300 ease-out"
          }`}
          style={{
            transform: `translate3d(calc(-${activeIndex * 100}% + ${dragOffset}px), 0, 0)`,
          }}
        >
          {SLIDE_MEDIA.map((media, idx) => {
            const slideText = t.player.slides[idx];
            return (
              <div
                key={media.src}
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} / ${count}: ${slideText.title}`}
                aria-hidden={idx !== activeIndex}
                className={`flex h-full w-full shrink-0 items-center justify-center ${
                  media.portrait ? "py-3" : ""
                }`}
              >
                <img
                  src={media.src}
                  alt={slideText.alt}
                  width={media.width}
                  height={media.height}
                  fetchPriority={idx === 0 ? "high" : "auto"}
                  loading={idx === 0 ? "eager" : "lazy"}
                  draggable={false}
                  className={
                    media.portrait
                      ? "mx-auto h-full w-auto rounded-[10px] border border-hairline object-contain shadow-lg"
                      : "h-full w-full object-contain"
                  }
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline bg-panel px-3 py-2 sm:px-4">
        <div className="flex min-w-0 items-center gap-2 text-xs" aria-live="polite">
          <span className="font-mono-tech text-muted tabular-nums">
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(count).padStart(2, "0")}
          </span>
          <span className="truncate font-medium text-ink">
            {currentSlide.title}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1" role="group" aria-label={t.player.carouselLabel}>
            {SLIDE_MEDIA.map((media, idx) => {
              const active = idx === activeIndex;
              const slideText = t.player.slides[idx];
              return (
                <button
                  key={media.src}
                  type="button"
                  onClick={() => goTo(idx)}
                  aria-current={active ? "true" : undefined}
                  aria-label={t.player.goToSlide(idx + 1, slideText.title)}
                  className="inline-flex min-h-[36px] items-center justify-center px-1 sm:min-h-[32px]"
                >
                  <span
                    className={`block h-1 rounded-full transition-colors ${
                      active ? "w-5 bg-[#FF3B30]" : "w-3 bg-[#3E4452] hover:bg-[#A1A6B3]"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label={t.player.prevSlide}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border border-hairline bg-elevated text-ink transition-colors hover:bg-[#272B35] sm:min-h-[34px] sm:min-w-[34px]"
            >
              <ChevronLeftIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label={t.player.nextSlide}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border border-hairline bg-elevated text-ink transition-colors hover:bg-[#272B35] sm:min-h-[34px] sm:min-w-[34px]"
            >
              <ChevronRightIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
