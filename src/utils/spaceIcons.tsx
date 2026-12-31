import React from 'react';
import { LayoutGrid } from 'lucide-react';
import { LucideGlyph } from '../components/LucideGlyph';
import { isEmoji } from './emoji';

// Get icon element by name - uses bundled Lucide icons
// isActive: when true, icon needs to be white (light) or black (dark) for contrast on badge
export const getIcon = (iconName: string, size: number = 14, isActive: boolean = false): React.ReactNode =>
{
  // Emoji icons render as text
  if (isEmoji(iconName))
  {
    return <span style={{ fontSize: size }} className="leading-none">{iconName}</span>;
  }

  // Special case: LayoutGrid is used for the "All" space
  if (iconName === 'LayoutGrid')
  {
    return <LayoutGrid size={size} />;
  }

  // Lucide strokes use currentColor so the parent text colour shows through
  const colorClass = isActive ? 'text-white dark:text-black' : undefined;

  return (
    <LucideGlyph
      name={iconName}
      size={size}
      className={colorClass}
    />
  );
};
