import { useEffect, useRef, useState } from 'react';
import { measureFaviconTint } from '../utils/faviconColor';
import { SpaceMessageAction } from '../utils/spaceMessages';
import { isDarkCssColor, prefersOsDark } from '../utils/shellTheme';

export interface ActiveTabTint
{
  background: string;
  accent?: string;
  dark: boolean;
}

interface ThemeMessage
{
  themeColor?: string | null;
  accent?: string;
  dark?: boolean;
  tabId?: number;
}

function isRestrictedUrl(url: string): boolean
{
  return url.startsWith('chrome://')
    || url.startsWith('chrome-extension://')
    || url.startsWith('edge://')
    || url.startsWith('about:')
    || url.startsWith('devtools://');
}

async function faviconFallback(url: string): Promise<ActiveTabTint | null>
{
  const measured = await measureFaviconTint(url);
  if (!measured) return null;
  return {
    background: measured.background,
    accent: measured.accent,
    dark: isDarkCssColor(measured.background),
  };
}

function fromPage(message: ThemeMessage): ActiveTabTint | null
{
  if (!message.themeColor) return null;
  return {
    background: message.themeColor,
    accent: message.accent,
    dark: message.dark ?? isDarkCssColor(message.themeColor),
  };
}

/**
 * Page colour for the active tab (theme-color / body background), with
 * favicon fallback when the page cannot be read.
 */
export function useActiveTabTint(enabled: boolean): ActiveTabTint | null
{
  const [tint, setTint] = useState<ActiveTabTint | null>(null);
  const activeTabIdRef = useRef<number | undefined>(undefined);

  useEffect(() =>
  {
    if (!enabled)
    {
      setTint(null);
      return;
    }

    let live = true;
    let requestId = 0;

    const apply = async (tab: chrome.tabs.Tab | undefined, page: ThemeMessage | null) =>
    {
      const id = ++requestId;
      const url = tab?.url;
      activeTabIdRef.current = tab?.id;
      if (!url || isRestrictedUrl(url))
      {
        if (live && id === requestId) setTint(null);
        return;
      }

      const pageTint = page ? fromPage(page) : null;
      if (pageTint)
      {
        if (live && id === requestId) setTint(pageTint);
        return;
      }

      try
      {
        const fallback = await faviconFallback(url);
        if (live && id === requestId) setTint(fallback);
      }
      catch
      {
        if (live && id === requestId) setTint(null);
      }
    };

    const refresh = () =>
    {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) =>
      {
        const tab = tabs[0];
        if (!tab?.id)
        {
          void apply(undefined, null);
          return;
        }
        chrome.runtime.sendMessage({
          action: SpaceMessageAction.GET_ACTIVE_TAB_THEME_COLOR,
          tabId: tab.id,
        }).then((page: ThemeMessage) =>
        {
          void apply(tab, page);
        }).catch(() =>
        {
          void apply(tab, null);
        });
      });
    };

    const onMessage = (
      message: ThemeMessage & { action?: string },
      sender: chrome.runtime.MessageSender
    ) =>
    {
      if (message.action !== SpaceMessageAction.THEME_COLOR_UPDATED) return;
      const tabId = message.tabId ?? sender.tab?.id;
      if (tabId == null || tabId !== activeTabIdRef.current) return;
      chrome.tabs.get(tabId, (tab) =>
      {
        void apply(tab, message);
      });
    };

    const onUpdated = (
      _tabId: number,
      changeInfo: chrome.tabs.TabChangeInfo,
      tab: chrome.tabs.Tab
    ) =>
    {
      if (!tab.active) return;
      if (changeInfo.url !== undefined || changeInfo.status === 'complete')
      {
        refresh();
      }
    };

    refresh();
    chrome.runtime.onMessage.addListener(onMessage);
    chrome.tabs.onActivated.addListener(refresh);
    chrome.tabs.onUpdated.addListener(onUpdated);

    return () =>
    {
      live = false;
      chrome.runtime.onMessage.removeListener(onMessage);
      chrome.tabs.onActivated.removeListener(refresh);
      chrome.tabs.onUpdated.removeListener(onUpdated);
    };
  }, [enabled]);

  return tint;
}

export function usePrefersDark(): boolean
{
  const [dark, setDark] = useState(prefersOsDark);

  useEffect(() =>
  {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setDark(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  return dark;
}
