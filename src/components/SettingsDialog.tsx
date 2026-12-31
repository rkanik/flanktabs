import { useState, useEffect, useRef } from 'react';
import { Dialog } from './Dialog';
import { FollowActiveTabMode } from '../utils/followActiveTab';
import type { LayoutDensity } from '../utils/indent';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export type BookmarkOpenMode = 'arc' | 'newTab' | 'activeTab';
export type TabGroupDisplayOrder = 'groupsFirst' | 'groupsLast' | 'chromeOrder';
export type { LayoutDensity };

export interface SettingsValues {
  fontSize: number;
  hideOtherBookmarks: boolean;
  tabGroupDisplayOrder: TabGroupDisplayOrder;
  pinnedIconSize: number;
  bookmarkOpenMode: BookmarkOpenMode;
  useSpaces: boolean;
  arcSingleClickOpensTab: boolean;
  audioQuickJump: boolean;
  /** Compact = current Arc density; relaxed = airier rows/padding. */
  layoutDensity: LayoutDensity;
  followActiveTab: FollowActiveTabMode;
}

interface SettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  settings: SettingsValues;
  onApply: (settings: SettingsValues) => void;
}

type SettingsTab = 'appearance' | 'behaviour' | 'debug';

export function SettingsDialog({
  isOpen,
  onClose,
  settings,
  onApply,
}: SettingsDialogProps) {
  const [tempFontSize, setTempFontSize] = useState(settings.fontSize);
  const [tempHideOtherBookmarks, setTempHideOtherBookmarks] = useState(settings.hideOtherBookmarks);
  const [tempTabGroupDisplayOrder, setTempTabGroupDisplayOrder] = useState(settings.tabGroupDisplayOrder);
  const [tempPinnedIconSize, setTempPinnedIconSize] = useState(settings.pinnedIconSize);
  const [tempBookmarkOpenMode, setTempBookmarkOpenMode] = useState(settings.bookmarkOpenMode);
  const [tempUseSpaces, setTempUseSpaces] = useState(settings.useSpaces);
  const [tempArcSingleClickOpensTab, setTempArcSingleClickOpensTab] = useState(settings.arcSingleClickOpensTab);
  const [tempAudioQuickJump, setTempAudioQuickJump] = useState(settings.audioQuickJump);
  const [tempLayoutDensity, setTempLayoutDensity] = useState(settings.layoutDensity);
  const [tempFollowActiveTab, setTempFollowActiveTab] = useState(settings.followActiveTab);
  const [activeTab, setActiveTab] = useState<SettingsTab>('appearance');

  const wasOpen = useRef(false);

  // Sync temp state when dialog opens (not on every settings change)
  useEffect(() => {
    if (isOpen && !wasOpen.current) {
      const storedFontSize = localStorage.getItem('sidebar-font-size-px');
      const storedPinnedIconSize = localStorage.getItem('sidebar-pinned-icon-size-px');
      setTempFontSize(storedFontSize ? parseInt(storedFontSize, 10) : settings.fontSize);
      setTempPinnedIconSize(storedPinnedIconSize ? parseInt(storedPinnedIconSize, 10) : settings.pinnedIconSize);
      const storedTabGroupDisplayOrder = localStorage.getItem('sidebar-tab-group-display-order');
      setTempTabGroupDisplayOrder((storedTabGroupDisplayOrder as TabGroupDisplayOrder) || settings.tabGroupDisplayOrder);

      setTempHideOtherBookmarks(settings.hideOtherBookmarks);
      setTempBookmarkOpenMode(settings.bookmarkOpenMode);
      setTempUseSpaces(settings.useSpaces);
      setTempArcSingleClickOpensTab(settings.arcSingleClickOpensTab);
      setTempAudioQuickJump(settings.audioQuickJump);
      setTempLayoutDensity(settings.layoutDensity);
      setTempFollowActiveTab(settings.followActiveTab);
      setActiveTab('appearance');
    }
    wasOpen.current = isOpen;
  }, [isOpen, settings]);

  const handleApply = () => {
    onApply({
      fontSize: tempFontSize,
      hideOtherBookmarks: tempHideOtherBookmarks,
      tabGroupDisplayOrder: tempTabGroupDisplayOrder,
      pinnedIconSize: tempPinnedIconSize,
      bookmarkOpenMode: tempBookmarkOpenMode,
      useSpaces: tempUseSpaces,
      arcSingleClickOpensTab: tempArcSingleClickOpensTab,
      audioQuickJump: tempAudioQuickJump,
      layoutDensity: tempLayoutDensity,
      followActiveTab: tempFollowActiveTab,
    });
  };

  const handleTempFontSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSize = parseInt(e.target.value, 10);
    if (!isNaN(newSize) && newSize > 4 && newSize < 72) {
      setTempFontSize(newSize);
    }
  };

  const handleTempPinnedIconSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSize = parseInt(e.target.value, 10);
    if (!isNaN(newSize) && newSize >= 12 && newSize <= 48) {
      setTempPinnedIconSize(newSize);
    }
  };

  const footerButtons = (
    <div className="flex justify-end gap-2 border-t border-border p-3">
      <Button type="button" variant="ghost" size="sm" onClick={onClose}>
        Cancel
      </Button>
      <Button type="button" size="sm" onClick={handleApply}>
        Apply
      </Button>
    </div>
  );

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Settings" maxWidth="max-w-xs" footer={footerButtons}>
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as SettingsTab)}>
        <div className="sticky top-0 z-10 border-b border-border bg-popover px-3 pt-2">
          <TabsList className="grid h-8 w-full grid-cols-2 data-[dev=true]:grid-cols-3">
            <TabsTrigger value="appearance" className="text-xs">Appearance</TabsTrigger>
            <TabsTrigger value="behaviour" className="text-xs">Behaviour</TabsTrigger>
            {import.meta.env.DEV && (
              <TabsTrigger value="debug" className="text-xs">Debug</TabsTrigger>
            )}
          </TabsList>
        </div>

        <div className="space-y-3 p-3">
          {activeTab === 'appearance' && (
            <>
              <div>
                <Label htmlFor="settings-font-size" className="mb-1 block">Font Size (px)</Label>
                <Input
                  id="settings-font-size"
                  type="number"
                  min="6"
                  max="36"
                  value={tempFontSize}
                  onChange={handleTempFontSizeChange}
                />
                <p className="mt-1 text-muted-foreground">Default: 14px</p>
              </div>

              <div>
                <Label htmlFor="settings-pin-size" className="mb-1 block">Pinned Icon Size (px)</Label>
                <Input
                  id="settings-pin-size"
                  type="number"
                  min="12"
                  max="48"
                  value={tempPinnedIconSize}
                  onChange={handleTempPinnedIconSizeChange}
                />
                <p className="mt-1 text-muted-foreground">Default: 22px</p>
              </div>

              <div>
                <Label className="mb-1 block">Layout density</Label>
                <Select
                  value={tempLayoutDensity}
                  onValueChange={(v) => setTempLayoutDensity(v as LayoutDensity)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="compact">Compact</SelectItem>
                    <SelectItem value="relaxed">Relaxed</SelectItem>
                  </SelectContent>
                </Select>
                <p className="mt-1 text-muted-foreground">
                  {tempLayoutDensity === 'compact'
                    ? 'Dense Arc-style rows (default)'
                    : 'Taller rows and more padding'}
                </p>
              </div>
            </>
          )}

          {activeTab === 'behaviour' && (
            <>
              <div>
                <Label className="mb-1 block">Open bookmark</Label>
                <Select
                  value={tempBookmarkOpenMode}
                  onValueChange={(v) => setTempBookmarkOpenMode(v as BookmarkOpenMode)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="arc">Arc style</SelectItem>
                    <SelectItem value="newTab">In new tab</SelectItem>
                    <SelectItem value="activeTab">In active tab</SelectItem>
                  </SelectContent>
                </Select>
                <p className="mt-1 text-muted-foreground">
                  {tempBookmarkOpenMode === 'arc' && 'Bookmarks act as persistent tabs in a group'}
                  {tempBookmarkOpenMode === 'newTab' && 'Opens bookmark in a new background tab'}
                  {tempBookmarkOpenMode === 'activeTab' && 'Replaces the current tab with the bookmark'}
                </p>
              </div>

              {tempBookmarkOpenMode === 'arc' && (
                <div>
                  <label className="flex cursor-pointer items-center gap-2">
                    <Checkbox
                      checked={tempArcSingleClickOpensTab}
                      onCheckedChange={(v) => setTempArcSingleClickOpensTab(v === true)}
                    />
                    Single click opens live tab
                  </label>
                  <p className="mt-0.5 ml-6 text-muted-foreground">
                    {tempArcSingleClickOpensTab
                      ? 'Single click opens the bookmark as a live tab'
                      : 'Single click selects; use the hover open button to load'}
                  </p>
                </div>
              )}

              <div>
                <label className="flex cursor-pointer items-center gap-2">
                  <Checkbox
                    checked={tempUseSpaces}
                    onCheckedChange={(v) => setTempUseSpaces(v === true)}
                  />
                  Show Spaces
                </label>
                <p className="mt-0.5 ml-6 text-muted-foreground">
                  {tempUseSpaces
                    ? 'Organize tabs and bookmarks into focused workspaces'
                    : 'All tabs, tab groups, and bookmarks shown in one list'}
                </p>
              </div>

              <div>
                <label className="flex cursor-pointer items-center gap-2">
                  <Checkbox
                    checked={tempAudioQuickJump}
                    onCheckedChange={(v) => setTempAudioQuickJump(v === true)}
                  />
                  Audio button: click to jump, hold to show list
                </label>
                <p className="mt-0.5 ml-6 text-muted-foreground">
                  {tempAudioQuickJump
                    ? 'Click jumps to the latest playing tab; hold opens the audio tabs list'
                    : 'Click opens the audio tabs list'}
                </p>
              </div>

              <div>
                <Label className="mb-1 block">Follow active tab</Label>
                <Select
                  value={tempFollowActiveTab}
                  onValueChange={(v) => setTempFollowActiveTab(v as FollowActiveTabMode)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="space-and-scroll">Switch space and show the tab</SelectItem>
                    <SelectItem value="space">Switch to the tab&apos;s space</SelectItem>
                    <SelectItem value="off">Off</SelectItem>
                  </SelectContent>
                </Select>
                <p className="mt-0.5 text-muted-foreground">
                  {tempFollowActiveTab === 'space-and-scroll' &&
                    'Always scroll to show the active tab, switching space when needed'}
                  {tempFollowActiveTab === 'space' &&
                    "Switch to the active tab's space; only scroll when the space changes"}
                  {tempFollowActiveTab === 'off' &&
                    'Sidebar stays put when you switch tabs'}
                </p>
              </div>

              <div>
                <Label className="mb-1 block">Tab group display order</Label>
                <Select
                  value={tempTabGroupDisplayOrder}
                  onValueChange={(v) => setTempTabGroupDisplayOrder(v as TabGroupDisplayOrder)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="groupsFirst">Groups before ungrouped tabs</SelectItem>
                    <SelectItem value="groupsLast">Groups after ungrouped tabs</SelectItem>
                    <SelectItem value="chromeOrder">Chrome&apos;s native order</SelectItem>
                  </SelectContent>
                </Select>
                <p className="mt-0.5 text-muted-foreground">Only applies in the All view</p>
              </div>
            </>
          )}

          {import.meta.env.DEV && activeTab === 'debug' && (
            <div className="flex items-center justify-between">
              <Label>Reset Welcome</Label>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() =>
                {
                  localStorage.removeItem('sidebar-has-seen-welcome');
                  alert('Welcome dialog reset. Reload extension to see it.');
                }}
              >
                Reset
              </Button>
            </div>
          )}
        </div>
      </Tabs>
    </Dialog>
  );
}
