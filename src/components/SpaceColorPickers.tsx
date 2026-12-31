import React from 'react';
import { SpaceAccentPalette } from './SpaceAccentPalette';
import { SpaceBgPalette } from './SpaceBgPalette';

interface SpaceColorPickersProps
{
  currentBgHex: string;
  onPickBg: (hex: string) => void;
  currentAccent?: string;
  onPickAccent?: (color: string) => void;
  showAccent?: boolean;
  showCustomHex?: boolean;
  fullWidth?: boolean;
}

export const SpaceColorPickers: React.FC<SpaceColorPickersProps> = ({
  currentBgHex,
  onPickBg,
  currentAccent = 'blue',
  onPickAccent,
  showAccent = true,
  showCustomHex = false,
  fullWidth = false,
}) =>
{
  return (
    <>
      {showAccent && onPickAccent && (
        <SpaceAccentPalette
          currentColor={currentAccent}
          onPick={onPickAccent}
          showCustomHex={showCustomHex}
          fullWidth={fullWidth}
        />
      )}
      <SpaceBgPalette currentHex={currentBgHex} onPick={onPickBg} fullWidth={fullWidth} />
    </>
  );
};
