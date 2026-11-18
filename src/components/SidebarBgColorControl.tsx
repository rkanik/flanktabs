import React from 'react';

/** Fallback shown in `<input type="color">` when no custom colour is stored. */
export const SIDEBAR_BG_PICKER_FALLBACK = '#1e293b';

interface SidebarBgColorControlProps
{
  /** Stored hex (e.g. `#1e293b`) or empty string for default/neutral. */
  color: string;
  onColorChange: (hex: string) => void;
  disabled?: boolean;
  /** When set, shows the Follow global checkbox above the picker. */
  followGlobal?: boolean;
  onFollowGlobalChange?: (follow: boolean) => void;
  showFollowCheckbox?: boolean;
  /** Clears colour back to empty (default background). */
  onReset?: () => void;
  showReset?: boolean;
}

/**
 * Shared sidebar-background colour UI: optional Follow-global checkbox,
 * native colour picker, hex readout, optional reset.
 */
export const SidebarBgColorControl: React.FC<SidebarBgColorControlProps> = ({
  color,
  onColorChange,
  disabled = false,
  followGlobal,
  onFollowGlobalChange,
  showFollowCheckbox = false,
  onReset,
  showReset = false,
}) =>
{
  const pickerDisabled = disabled || (showFollowCheckbox && followGlobal === true);
  const pickerValue = /^#[0-9A-Fa-f]{6}$/.test(color) ? color : SIDEBAR_BG_PICKER_FALLBACK;

  return (
    <div>
      {showFollowCheckbox && onFollowGlobalChange && (
        <label className="flex items-center gap-2 text-gray-700 dark:text-gray-300 cursor-pointer mb-2">
          <input
            type="checkbox"
            checked={followGlobal === true}
            onChange={(e) => onFollowGlobalChange(e.target.checked)}
            className="rounded border-gray-300 dark:border-gray-600"
          />
          Follow global background colour
        </label>
      )}

      <div className={`flex items-center gap-2 ${showFollowCheckbox ? 'ml-5' : ''}`}>
        <input
          type="color"
          value={pickerValue}
          disabled={pickerDisabled}
          onChange={(e) => onColorChange(e.target.value)}
          className="h-8 w-10 cursor-pointer rounded border border-gray-300 dark:border-gray-600 bg-transparent disabled:opacity-40 disabled:cursor-not-allowed"
          title={pickerDisabled ? 'Disabled while following global' : 'Sidebar background colour'}
        />
        <span className={`font-mono text-gray-600 dark:text-gray-400 ${pickerDisabled ? 'opacity-40' : ''}`}>
          {color || 'default'}
        </span>
        {showReset && onReset && color && !pickerDisabled && (
          <button
            type="button"
            onClick={onReset}
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
};
