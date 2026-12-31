import React, { useEffect, useState } from 'react';
import { SidebarBgCatalog, isSidebarBgHex } from '../utils/sidebarBackground';
import { HorizontalScrollStrip } from './HorizontalScrollStrip';
import { cn } from '@/lib/utils';

interface SpaceBgPaletteProps
{
  currentHex: string;
  onPick: (hex: string) => void;
  fullWidth?: boolean;
}

const catalog = new SidebarBgCatalog();

const SWATCH_CLASS =
  'h-5 w-5 shrink-0 rounded-full border border-border';

export const SpaceBgPalette: React.FC<SpaceBgPaletteProps> = ({
  currentHex,
  onPick,
  fullWidth = false,
}) =>
{
  const selected = isSidebarBgHex(currentHex) ? currentHex.toLowerCase() : '';
  const rowClass = fullWidth ? 'w-full' : 'max-w-[14rem]';
  const [openHueId, setOpenHueId] = useState<string | null>(
    () => catalog.hueIdForHex(selected)
  );

  // Keep the shade row on the hue that owns the current background
  useEffect(() =>
  {
    setOpenHueId(catalog.hueIdForHex(selected));
  }, [selected]);

  const openHue = openHueId ? catalog.hueById(openHueId) : undefined;

  return (
    <div className="px-2 py-1.5" onClick={(e) => e.stopPropagation()}>
      <div className="mb-1.5 text-xs text-muted-foreground">Background</div>
      <HorizontalScrollStrip className={rowClass}>
        <button
          type="button"
          title="Default"
          aria-label="Default"
          aria-pressed={selected === ''}
          onClick={(e) =>
          {
            e.stopPropagation();
            onPick('');
          }}
          className={cn(
            SWATCH_CLASS,
            'bg-muted',
            selected === '' && 'ring-2 ring-primary ring-offset-1 ring-offset-popover'
          )}
        />
        {catalog.hues().map((hue) =>
        {
          const isOpen = openHueId === hue.id;
          return (
            <button
              key={hue.id}
              type="button"
              title={hue.label}
              aria-label={hue.label}
              aria-pressed={isOpen}
              onClick={(e) =>
              {
                e.stopPropagation();
                setOpenHueId(hue.id);
              }}
              className={cn(
                SWATCH_CLASS,
                isOpen && 'ring-2 ring-primary ring-offset-1 ring-offset-popover'
              )}
              style={{ backgroundColor: hue.chipHex }}
            />
          );
        })}
      </HorizontalScrollStrip>

      {openHue && (
        <HorizontalScrollStrip className={cn('mt-1.5', rowClass)}>
          {openHue.shades.map((swatch) =>
          {
            const isSelected = selected === swatch.hex.toLowerCase();
            return (
              <button
                key={swatch.id}
                type="button"
                title={swatch.label}
                aria-label={swatch.label}
                aria-pressed={isSelected}
                onClick={(e) =>
                {
                  e.stopPropagation();
                  onPick(swatch.hex);
                }}
                className={cn(
                  SWATCH_CLASS,
                  isSelected && 'ring-2 ring-primary ring-offset-1 ring-offset-popover'
                )}
                style={{ backgroundColor: swatch.hex }}
              />
            );
          })}
        </HorizontalScrollStrip>
      )}
    </div>
  );
};
