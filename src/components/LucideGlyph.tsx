import React from 'react';
import { DynamicIcon, type IconName } from 'lucide-react/dynamic';
import { lucideIconCatalog } from '../utils/iconify';

interface LucideGlyphProps
{
  name: string;
  size?: number;
  className?: string;
}

/** Render one Lucide icon from the bundled lucide-react set. */
export const LucideGlyph: React.FC<LucideGlyphProps> = ({
  name,
  size = 18,
  className,
}) =>
{
  // Stored names can be stale; skip unknown glyphs instead of throwing
  if (!lucideIconCatalog.has(name))
  {
    return null;
  }

  return (
    <DynamicIcon
      name={name as IconName}
      size={size}
      className={className}
    />
  );
};
