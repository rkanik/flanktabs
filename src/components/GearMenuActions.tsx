import React, { useEffect, useState } from 'react';
import { Volume2, LocateFixed, Filter, RotateCcwSquare, RotateCwSquare } from 'lucide-react';
import * as DropdownMenu from './menu/DropdownMenu';
import { useSpacesContext } from '../contexts/SpacesContext';
import { useShowActiveTab } from '../hooks/useFollowActiveTab';
import { tabHistoryManagerProxy } from '../managers/proxies/tabHistoryManagerProxy';
import { TabHistoryItem } from '../managers/shared/tabHistoryManagerApi';

interface GearMenuActionsProps
{
  filterLiveTabs: boolean;
  onFilterLiveTabsToggle: () => void;
  onAudioDialogOpen: () => void;
  onAudioTabJump?: () => void;
}

export const GearMenuActions: React.FC<GearMenuActionsProps> = ({
  filterLiveTabs,
  onFilterLiveTabsToggle,
  onAudioDialogOpen,
  onAudioTabJump,
}) =>
{
  const { windowId } = useSpacesContext();
  const showActiveTab = useShowActiveTab();
  const [historyBefore, setHistoryBefore] = useState<TabHistoryItem[]>([]);
  const [historyAfter, setHistoryAfter] = useState<TabHistoryItem[]>([]);

  // Load tab history when the gear menu opens so Previous/Next can list entries
  useEffect(() =>
  {
    if (windowId === null) return;
    tabHistoryManagerProxy.getHistoryDetails(windowId).then((details) =>
    {
      setHistoryBefore(details.before || []);
      setHistoryAfter(details.after || []);
    }).catch(() =>
    {
      setHistoryBefore([]);
      setHistoryAfter([]);
    });
  }, [windowId]);

  const goPrev = () =>
  {
    if (windowId === null) return;
    tabHistoryManagerProxy.navigate(windowId, -1);
  };

  const goNext = () =>
  {
    if (windowId === null) return;
    tabHistoryManagerProxy.navigate(windowId, 1);
  };

  const goToIndex = (index: number) =>
  {
    if (windowId === null) return;
    tabHistoryManagerProxy.navigateToIndex(windowId, index);
  };

  return (
    <>
      <DropdownMenu.Item onSelect={goPrev}>
        <RotateCcwSquare size={14} className="mr-2 -rotate-90" />
        Previous used tab
      </DropdownMenu.Item>
      {/* Recent history behind the current tab, most-recent first */}
      {historyBefore.slice(0, 5).map((item) => (
        <DropdownMenu.Item
          key={`prev-${item.tabId}`}
          onSelect={() => goToIndex(item.index)}
        >
          {item.favIconUrl ? (
            <img src={item.favIconUrl} alt="" className="mr-2 h-4 w-4 flex-shrink-0" />
          ) : (
            <div className="mr-2 h-4 w-4 flex-shrink-0 rounded bg-muted" />
          )}
          <span className="truncate">{item.title}</span>
        </DropdownMenu.Item>
      ))}
      <DropdownMenu.Item onSelect={goNext}>
        <RotateCwSquare size={14} className="mr-2 rotate-90" />
        Next used tab
      </DropdownMenu.Item>
      {historyAfter.slice(0, 5).map((item) => (
        <DropdownMenu.Item
          key={`next-${item.tabId}`}
          onSelect={() => goToIndex(item.index)}
        >
          {item.favIconUrl ? (
            <img src={item.favIconUrl} alt="" className="mr-2 h-4 w-4 flex-shrink-0" />
          ) : (
            <div className="mr-2 h-4 w-4 flex-shrink-0 rounded bg-muted" />
          )}
          <span className="truncate">{item.title}</span>
        </DropdownMenu.Item>
      ))}
      <DropdownMenu.Item onSelect={onAudioTabJump ?? onAudioDialogOpen}>
        <Volume2 size={14} className="mr-2" />
        Audio tabs
      </DropdownMenu.Item>
      {onAudioTabJump && (
        <DropdownMenu.Item onSelect={onAudioDialogOpen}>
          <Volume2 size={14} className="mr-2" />
          Audio tab list
        </DropdownMenu.Item>
      )}
      <DropdownMenu.Item onSelect={showActiveTab}>
        <LocateFixed size={14} className="mr-2" />
        Show active tab
      </DropdownMenu.Item>
      <DropdownMenu.Item onSelect={onFilterLiveTabsToggle}>
        <Filter size={14} className="mr-2" />
        {filterLiveTabs ? 'Show all bookmarks' : 'Open tabs only'}
      </DropdownMenu.Item>
      <DropdownMenu.Separator />
    </>
  );
};
