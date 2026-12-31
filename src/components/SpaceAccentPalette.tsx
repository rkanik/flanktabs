import React, { useCallback, useEffect, useState } from 'react';
import { TailwindAccentCatalog } from '../utils/tailwindAccents';
import { HorizontalScrollStrip } from './HorizontalScrollStrip';
import { cn } from '@/lib/utils';

interface SpaceAccentPaletteProps
{
  currentColor: string;
  onPick: (color: string) => void;
  showCustomHex?: boolean;
  fullWidth?: boolean;
}

const catalog = new TailwindAccentCatalog();

const SWATCH_CLASS =
  'h-5 w-5 shrink-0 rounded-full border border-border';

export const SpaceAccentPalette: React.FC<SpaceAccentPaletteProps> = ({
  currentColor,
  onPick,
  showCustomHex = false,
  fullWidth = false,
}) =>
{
  const selectedHex = catalog.canonicalHex(currentColor);
  const [hexInput, setHexInput] = useState(
    currentColor.startsWith('#') ? currentColor : ''
  );
  const [openHueId, setOpenHueId] = useState<string | null>(
    () => catalog.hueIdForColor(currentColor)
  );
  const rowClass = fullWidth ? 'w-full' : 'max-w-[14rem]';
  const isPreset = selectedHex !== '' && catalog.hasHex(selectedHex);
  const openHue = openHueId ? catalog.hueById(openHueId) : undefined;

  // Keep the hex field in sync when the dialog reopens on another space
  useEffect(() =>
  {
    setHexInput(currentColor.startsWith('#') ? currentColor : '');
  }, [currentColor]);

  // Keep the shade row on the hue that owns the current accent
  useEffect(() =>
  {
    setOpenHueId(catalog.hueIdForColor(currentColor));
  }, [currentColor]);

  const submitHex = useCallback(() =>
  {
    const hex = hexInput.trim();
    if (/^#?[0-9A-Fa-f]{6}$/.test(hex))
    {
      const normalized = hex.startsWith('#') ? hex : `#${hex}`;
      setHexInput(normalized);
      onPick(normalized);
    }
  }, [hexInput, onPick]);

  return (
    <div className="px-2 py-1.5" onClick={(e) => e.stopPropagation()}>
      <div className="mb-1.5 text-xs text-muted-foreground">Accent</div>
      <HorizontalScrollStrip className={rowClass}>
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
        {!isPreset && currentColor.startsWith('#') && (
          <span
            className={cn(
              SWATCH_CLASS,
              'ring-2 ring-primary ring-offset-1 ring-offset-popover'
            )}
            style={{ backgroundColor: currentColor }}
            title={currentColor}
          />
        )}
      </HorizontalScrollStrip>

      {openHue && (
        <HorizontalScrollStrip className={cn('mt-1.5', rowClass)}>
          {openHue.shades.map((swatch) =>
          {
            const isSelected = selectedHex === swatch.hex.toLowerCase();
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

      {showCustomHex && (
        <div className="mt-1.5 flex items-center gap-1">
          <input
            type="text"
            value={hexInput}
            onChange={(e) => setHexInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitHex()}
            placeholder="#hex"
            className="w-16 rounded border px-1.5 py-0.5 text-[0.85em] outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
          />
          <button
            type="button"
            onClick={submitHex}
            className="rounded bg-gray-200 px-1.5 py-0.5 text-[0.85em] text-blue-500 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600"
          >
            Set
          </button>
        </div>
      )}
    </div>
  );
};
