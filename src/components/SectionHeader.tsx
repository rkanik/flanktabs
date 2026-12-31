import React, { ReactNode, useRef } from 'react';
import { MoreHorizontal } from 'lucide-react';
import * as ContextMenu from './menu/ContextMenu';
import { getIndentPadding } from '../utils/indent';
import { useLayout, useLayoutDensity } from '../contexts/LayoutDensityContext';

interface SectionHeaderProps
{
  label: string;
  icon?: ReactNode;
  menuContent: ReactNode;
  menuTitle?: string;
  fontSize?: number;
  showMenuButton?: boolean;
  textClassName?: string;
  labelClassName?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  label,
  icon,
  menuContent,
  menuTitle = 'Options',
  fontSize,
  showMenuButton = true,
  textClassName,
  labelClassName,
}) =>
{
  const density = useLayoutDensity();
  const layout = useLayout();
  const menuJustClosedRef = useRef(false);

  const handleMenuButtonMouseDown = (
    _e: React.MouseEvent<HTMLButtonElement>,
    isMenuOpen: boolean
  ) =>
  {
    if (isMenuOpen)
    {
      menuJustClosedRef.current = true;
    }
  };

  const handleMenuButtonClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    openMenu: (x: number, y: number) => void
  ) =>
  {
    e.stopPropagation();
    if (menuJustClosedRef.current)
    {
      menuJustClosedRef.current = false;
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    openMenu(rect.right, rect.bottom);
  };

  const defaultTextColor = 'text-muted-foreground';
  const isSpaceTitle = !!icon;

  // Space title keeps its larger label. Section labels match tree row height and indent.
  const rowClass = isSpaceTitle
    ? `group relative mx-1 flex items-center rounded-full py-1.5 select-none outline-none ${textClassName ?? defaultTextColor}`
    : `group relative mx-1 flex items-center rounded-full select-none outline-none ${layout.ROW_HEIGHT_CLASS} ${textClassName ?? defaultTextColor}`;

  const headerPadStyle = {
    paddingLeft: `${getIndentPadding(0, density)}px`,
    paddingRight: '8px',
    ...(fontSize ? { fontSize: `${fontSize}px` } : {})
  };

  const headerLabel = (
    <>
      {!isSpaceTitle && (
        <>
          <div
            className="flex h-full shrink-0 items-center justify-center"
            style={{ width: layout.CHEVRON_WIDTH }}
          />
          <div
            className="shrink-0"
            style={{ width: layout.ICON_WIDTH, marginRight: layout.GAP }}
          />
        </>
      )}
      {icon && (
        <span className="mr-2 flex flex-shrink-0 items-center">
          {icon}
        </span>
      )}
      <span className={`flex-1 ${labelClassName ?? ''}`}>
        {label}
      </span>
    </>
  );

  const headerContent = (
    <div
      className={rowClass}
      style={headerPadStyle}
    >
      {headerLabel}
    </div>
  );

  if (!showMenuButton)
  {
    return (
      <ContextMenu.Root>
        <ContextMenu.Trigger asChild>
          {headerContent}
        </ContextMenu.Trigger>
        <ContextMenu.Portal>
          <ContextMenu.Content>
            {menuContent}
          </ContextMenu.Content>
        </ContextMenu.Portal>
      </ContextMenu.Root>
    );
  }

  return (
    <ContextMenu.Root>
      {({ open: openMenu, isOpen: isMenuOpen }) => (
        <>
          <div
            className={rowClass}
            style={headerPadStyle}
          >
            {!isSpaceTitle && (
              <>
                <div
                  className="flex h-full shrink-0 items-center justify-center"
                  style={{ width: layout.CHEVRON_WIDTH }}
                />
                <div
                  className="shrink-0"
                  style={{ width: layout.ICON_WIDTH, marginRight: layout.GAP }}
                />
              </>
            )}
            {icon && (
              <span className="mr-2 flex flex-shrink-0 items-center">
                {icon}
              </span>
            )}
            <span className={`flex-1 ${isSpaceTitle ? 'text-foreground' : ''} ${labelClassName ?? ''}`}>
              {label}
            </span>
            <button
              type="button"
              onMouseDown={(e) => handleMenuButtonMouseDown(e, isMenuOpen)}
              onClick={(e) => handleMenuButtonClick(e, openMenu)}
              className="rounded-full p-1 text-muted-foreground hover:bg-[var(--space-dock)] hover:text-foreground"
              title={menuTitle}
              aria-label={menuTitle}
            >
              <MoreHorizontal size={Math.max(fontSize ?? 14, 16)} />
            </button>
          </div>
          <ContextMenu.Portal>
            <ContextMenu.Content>
              {menuContent}
            </ContextMenu.Content>
          </ContextMenu.Portal>
        </>
      )}
    </ContextMenu.Root>
  );
};
