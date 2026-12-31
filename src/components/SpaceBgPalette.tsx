import React from 'react';
import { SIDEBAR_BG_PALETTE, isSidebarBgHex } from '../utils/sidebarBackground';
import { cn } from '@/lib/utils';

interface SpaceBgPaletteProps
{
  currentHex: string;
  onPick: (hex: string) => void;
}

export const SpaceBgPalette: React.FC<SpaceBgPaletteProps> = ({
  currentHex,
  onPick,
}) =>
{
  const selected = isSidebarBgHex(currentHex) ? currentHex.toLowerCase() : '';

  return (
    <div className="px-2 py-1.5" onClick={(e) => e.stopPropagation()}>
      <div className="mb-1.5 text-xs text-muted-foreground">Color</div>
      <div className="grid grid-cols-[repeat(7,1.25rem)] gap-1.5">
        {SIDEBAR_BG_PALETTE.map((swatch) =>
        {
          const isDefault = swatch.hex === '';
          const isSelected = isDefault ? selected === '' : selected === swatch.hex.toLowerCase();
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
                'h-5 w-5 rounded-full border border-border',
                isSelected && 'ring-2 ring-primary ring-offset-1 ring-offset-popover',
                isDefault && 'bg-muted'
              )}
              style={isDefault ? undefined : { backgroundColor: swatch.hex }}
            />
          );
        })}
      </div>
    </div>
  );
};
