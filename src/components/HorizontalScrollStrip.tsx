import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HorizontalScrollStripProps
{
  className?: string;
  children: React.ReactNode;
}

const SCROLL_STEP_PX = 72;

export const HorizontalScrollStrip: React.FC<HorizontalScrollStripProps> = ({
  className,
  children,
}) =>
{
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateOverflow = useCallback(() =>
  {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 1);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }, []);

  useLayoutEffect(() =>
  {
    updateOverflow();
    const el = scrollerRef.current;
    if (!el) return;

    const observer = new ResizeObserver(updateOverflow);
    observer.observe(el);
    el.addEventListener('scroll', updateOverflow, { passive: true });
    return () =>
    {
      observer.disconnect();
      el.removeEventListener('scroll', updateOverflow);
    };
  }, [updateOverflow, children]);

  const scrollByDir = (direction: -1 | 1) =>
  {
    scrollerRef.current?.scrollBy({ left: direction * SCROLL_STEP_PX, behavior: 'smooth' });
  };

  return (
    <div className={cn('relative', className)}>
      <div
        ref={scrollerRef}
        className="no-scrollbar flex items-center gap-1.5 overflow-x-auto px-1 py-1"
      >
        {children}
      </div>

      {canScrollLeft && (
        <button
          type="button"
          aria-label="Scroll left"
          onClick={(e) =>
          {
            e.stopPropagation();
            scrollByDir(-1);
          }}
          className="absolute inset-y-0 left-0 z-10 flex w-7 items-center justify-start bg-gradient-to-r from-popover via-popover/90 to-transparent pl-0.5 text-muted-foreground"
        >
          <ChevronLeft size={14} />
        </button>
      )}

      {canScrollRight && (
        <button
          type="button"
          aria-label="Scroll right"
          onClick={(e) =>
          {
            e.stopPropagation();
            scrollByDir(1);
          }}
          className="absolute inset-y-0 right-0 z-10 flex w-7 items-center justify-end bg-gradient-to-l from-popover via-popover/90 to-transparent pr-0.5 text-muted-foreground"
        >
          <ChevronRight size={14} />
        </button>
      )}
    </div>
  );
};
