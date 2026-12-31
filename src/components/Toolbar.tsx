import { Settings, ChevronDown, X, Save, Clock, Bookmark, Trash2, HelpCircle, Search } from 'lucide-react';
import React, { forwardRef, useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';

interface ToolbarProps
{
  onMenuToggle: () => void;
  menuButtonRef: React.RefObject<HTMLButtonElement>;
  filterText: string;
  onFilterTextChange: (text: string) => void;
  savedFilters: string[];
  recentFilters: string[];
  onSaveFilter: (text: string) => void;
  onDeleteSavedFilter: (text: string) => void;
  onApplyFilter: (text: string) => void;
  onUpdateRecent?: (text: string, existingEntry?: string) => void;
  onShowToast?: (message: string) => void;
  hasUnreadNews?: boolean;
}

const DEBOUNCE_MS = 300;

export const Toolbar = forwardRef<HTMLButtonElement, ToolbarProps>(({
  onMenuToggle,
  menuButtonRef,
  filterText,
  onFilterTextChange,
  savedFilters,
  recentFilters,
  onSaveFilter,
  onDeleteSavedFilter,
  onApplyFilter,
  onUpdateRecent,
  onShowToast,
  hasUnreadNews = false,
}, _ref) =>
{
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const dropdownButtonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [showSyntaxHelp, setShowSyntaxHelp] = useState(false);
  const syntaxHelpRef = useRef<HTMLDivElement>(null);
  const syntaxHelpButtonRef = useRef<HTMLButtonElement>(null);

  const [inputValue, setInputValue] = useState(filterText);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [sessionRecentEntry, setSessionRecentEntry] = useState<string | null>(null);

  useEffect(() =>
  {
    setInputValue(filterText);
  }, [filterText]);

  const handleInputChange = useCallback((value: string) =>
  {
    const oldValue = inputValue.trim();
    const newValue = value.trim();

    const hadMeaningfulContent = oldValue.length >= 3;
    const isCleared = newValue.length === 0;
    const isReplacement = newValue.length > 0 &&
      newValue.length <= 2 &&
      !oldValue.toLowerCase().startsWith(newValue.toLowerCase());

    // Save the previous query when the user clears or replaces a real search
    if (hadMeaningfulContent && (isCleared || isReplacement) && onUpdateRecent)
    {
      onUpdateRecent(oldValue, sessionRecentEntry ?? undefined);
      setSessionRecentEntry(null);
    }

    setInputValue(value);

    if (debounceTimerRef.current)
    {
      clearTimeout(debounceTimerRef.current);
    }

    if (newValue === '')
    {
      setSessionRecentEntry(null);
      onFilterTextChange('');
      return;
    }

    debounceTimerRef.current = setTimeout(() =>
    {
      onFilterTextChange(value);
    }, DEBOUNCE_MS);
  }, [onFilterTextChange, inputValue, sessionRecentEntry, onUpdateRecent]);

  useEffect(() =>
  {
    return () =>
    {
      if (debounceTimerRef.current)
      {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const commitToRecent = useCallback(() =>
  {
    const trimmed = inputValue.trim();
    if (!trimmed || !onUpdateRecent) return;
    onUpdateRecent(trimmed, sessionRecentEntry ?? undefined);
    setSessionRecentEntry(trimmed);
  }, [inputValue, sessionRecentEntry, onUpdateRecent]);

  useEffect(() =>
  {
    const handleClickOutside = (e: MouseEvent) =>
    {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        dropdownButtonRef.current &&
        !dropdownButtonRef.current.contains(e.target as Node)
      )
      {
        setShowDropdown(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) =>
    {
      if (e.key === 'Escape' && showDropdown)
      {
        e.preventDefault();
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () =>
    {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [showDropdown]);

  useEffect(() =>
  {
    if (!showSyntaxHelp) return;

    const handleClickOutside = (e: MouseEvent) =>
    {
      if (
        syntaxHelpRef.current &&
        !syntaxHelpRef.current.contains(e.target as Node) &&
        syntaxHelpButtonRef.current &&
        !syntaxHelpButtonRef.current.contains(e.target as Node)
      )
      {
        setShowSyntaxHelp(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) =>
    {
      if (e.key === 'Escape')
      {
        e.preventDefault();
        setShowSyntaxHelp(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () =>
    {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [showSyntaxHelp]);

  useEffect(() =>
  {
    const focusInputWithCursorAtEnd = () =>
    {
      const input = inputRef.current;
      if (input)
      {
        input.focus();
        const len = input.value.length;
        input.setSelectionRange(len, len);
      }
    };

    const handleCommand = (command: string) =>
    {
      if (command === 'focus-filter-input')
      {
        focusInputWithCursorAtEnd();
      }
    };

    chrome.commands.onCommand.addListener(handleCommand);
    return () => chrome.commands.onCommand.removeListener(handleCommand);
  }, []);

  const handleInputKeydown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) =>
  {
    if (e.key === 'ArrowDown')
    {
      e.preventDefault();
      setShowDropdown(true);
    }
    else if (e.key === 'Enter')
    {
      e.preventDefault();
      commitToRecent();
    }
  }, [commitToRecent]);

  const handleInputBlur = useCallback(() =>
  {
    commitToRecent();
  }, [commitToRecent]);

  const handleSaveFilter = () =>
  {
    const trimmed = inputValue.trim();
    if (trimmed && !savedFilters.includes(trimmed))
    {
      onSaveFilter(trimmed);
      onShowToast?.(`"${trimmed}" filter saved`);
    }
  };

  const handleSelectFilter = (text: string) =>
  {
    commitToRecent();
    onApplyFilter(text);
    setSessionRecentEntry(text);
    setShowDropdown(false);
  };

  const handleClearFilter = () =>
  {
    if (debounceTimerRef.current)
    {
      clearTimeout(debounceTimerRef.current);
    }
    setInputValue('');
    setSessionRecentEntry(null);
    onFilterTextChange('');
  };

  const canSave = inputValue.trim() && !savedFilters.includes(inputValue.trim());

  return (
    <div className="flex items-center gap-2 px-3 pb-2 pt-3">
      <div className="relative min-w-0 flex-1">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleInputKeydown}
          onBlur={handleInputBlur}
          onFocus={() => setShowDropdown(true)}
          placeholder="Search tabs and bookmarks"
          className="h-9 w-full rounded-full border border-border bg-muted/60 py-1 pl-9 pr-16 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        />

        {inputValue && (
          <button
            type="button"
            onClick={handleClearFilter}
            title="Clear filter"
            className="absolute right-8 top-1/2 -translate-y-1/2 p-0.5 text-muted-foreground hover:text-foreground"
          >
            <X size={14} />
          </button>
        )}

        <button
          ref={dropdownButtonRef}
          type="button"
          onClick={() => setShowDropdown(!showDropdown)}
          title="Saved Filters"
          className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-muted-foreground hover:text-foreground"
        >
          <ChevronDown size={16} />
        </button>

        {showDropdown && (
          <div
            ref={dropdownRef}
            className="absolute left-0 right-0 top-full z-50 mt-1 max-h-64 overflow-y-auto rounded-md border border-border bg-popover py-1 text-popover-foreground shadow-md"
          >
            {savedFilters.length > 0 && (
              <>
                <div className="flex items-center gap-1 px-3 py-1 font-medium text-muted-foreground">
                  <Bookmark size={12} />
                  Saved Filters
                </div>
                {savedFilters.map((filter) => (
                  <div
                    key={`saved-${filter}`}
                    className="group flex cursor-pointer items-center justify-between px-3 py-1.5 hover:bg-accent"
                  >
                    <span
                      onClick={() => handleSelectFilter(filter)}
                      className="flex-1 truncate"
                    >
                      {filter}
                    </span>
                    <button
                      type="button"
                      onClick={(e) =>
                      {
                        e.stopPropagation();
                        onDeleteSavedFilter(filter);
                      }}
                      className="p-0.5 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                      title="Delete saved filter"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </>
            )}

            {recentFilters.length > 0 && (
              <>
                {savedFilters.length > 0 && (
                  <div className="my-1 border-t border-border" />
                )}
                <div className="flex items-center gap-1 px-3 py-1 font-medium text-muted-foreground">
                  <Clock size={12} />
                  Recent
                </div>
                {recentFilters.map((filter) => (
                  <div
                    key={`recent-${filter}`}
                    onClick={() => handleSelectFilter(filter)}
                    className="cursor-pointer px-3 py-1.5 hover:bg-accent"
                  >
                    <span className="block truncate">{filter}</span>
                  </div>
                ))}
              </>
            )}

            {savedFilters.length === 0 && recentFilters.length === 0 && (
              <div className="px-3 py-2 text-center text-muted-foreground">
                No saved or recent filters
              </div>
            )}

            <div className="my-1 border-t border-border" />
            <div className="flex items-center justify-between px-2 py-1">
              <button
                type="button"
                onClick={handleSaveFilter}
                disabled={!canSave}
                title={canSave ? 'Save filter' : inputValue.trim() ? 'Already saved' : 'Enter filter text first'}
                className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs ${
                  canSave
                    ? 'text-primary hover:bg-accent'
                    : 'text-muted-foreground/50'
                }`}
              >
                <Save size={12} />
                Save
              </button>
              <div className="relative">
                <button
                  ref={syntaxHelpButtonRef}
                  type="button"
                  onClick={() => setShowSyntaxHelp(!showSyntaxHelp)}
                  title="Search syntax help"
                  className="rounded-md p-1 text-muted-foreground hover:text-foreground"
                >
                  <HelpCircle size={14} />
                </button>
                {showSyntaxHelp && (
                  <div
                    ref={syntaxHelpRef}
                    className="absolute right-0 top-full z-50 mt-1 w-56 rounded-md border border-border bg-popover px-3 py-2 text-sm shadow-md"
                  >
                    <div className="mb-2 font-medium">Search Syntax</div>
                    <div className="space-y-1 text-xs text-muted-foreground">
                      <div className="flex justify-between"><span>space</span><span>implicit AND</span></div>
                      <div className="flex justify-between"><span>&amp;&amp;</span><span>AND</span></div>
                      <div className="flex justify-between"><span>||</span><span>OR</span></div>
                      <div className="flex justify-between"><span>!</span><span>NOT</span></div>
                      <div className="flex justify-between"><span>( )</span><span>grouping</span></div>
                      <div className="flex justify-between"><span>"..." '...'</span><span>exact phrase</span></div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="relative">
        <Button
          ref={menuButtonRef}
          type="button"
          variant="ghost"
          size="icon"
          onClick={onMenuToggle}
          title="Menu"
          className="rounded-full text-muted-foreground"
        >
          <Settings size={18} />
        </Button>
        {hasUnreadNews && (
          <span className="pointer-events-none absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
        )}
      </div>
    </div>
  );
});

Toolbar.displayName = 'Toolbar';
