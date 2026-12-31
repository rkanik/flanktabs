import { SpaceMessageAction } from '../utils/spaceMessages';
import { readPageTheme } from './readPageTheme';

const DEBOUNCE_MS = 100;

function canProbe(): boolean
{
  const protocol = location.protocol;
  return protocol === 'http:' || protocol === 'https:';
}

function publish(): void
{
  if (!canProbe()) return;
  const theme = readPageTheme();
  chrome.runtime.sendMessage({
    action: SpaceMessageAction.THEME_COLOR_UPDATED,
    themeColor: theme?.background ?? null,
    accent: theme?.accent,
    dark: theme?.dark ?? false,
    href: location.href,
  }).catch(() =>
  {
    // Side panel or service worker may be asleep
  });
}

function start(): void
{
  if (!canProbe()) return;

  let timer: ReturnType<typeof setTimeout> | undefined;
  const schedule = () =>
  {
    if (timer) clearTimeout(timer);
    timer = setTimeout(publish, DEBOUNCE_MS);
  };

  // Theme-color meta, class, and inline style shifts (SPA / dark toggle)
  const observer = new MutationObserver(schedule);
  if (document.head)
  {
    observer.observe(document.head, { childList: true, subtree: true, attributes: true });
  }
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'style'],
  });
  if (document.body)
  {
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['class', 'style'],
    });
  }

  const scheme = window.matchMedia('(prefers-color-scheme: dark)');
  scheme.addEventListener('change', schedule);

  publish();
}

start();
