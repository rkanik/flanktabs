import { getFaviconUrl } from './favicon';

export interface FaviconTint
{
  /** Soft background seed from favicon (vibrant when colourful). */
  background: string;
  /** Clear accent hue for highlights; absent for grey icons. */
  accent?: string;
}

const cache = new Map<string, FaviconTint | null>();

/** Bump when sampling algorithm changes so stale washes do not stick. */
const CACHE_VERSION = 'v2';

const SAMPLE_SIZE = 24;

/**
 * Vibrant hue from favicon pixels (Opentune-style): weight colourful mid-bright
 * pixels into hue buckets; grey / near-black icons return null.
 */
function vibrantBackground(data: Uint8ClampedArray, darkUi: boolean): string | null
{
  const BUCKETS = 24;
  const weight = new Array<number>(BUCKETS).fill(0);
  const sums = Array.from({ length: BUCKETS }, () => [0, 0, 0]);
  let total = 0;

  // Score colourful mid-tone pixels into hue buckets
  for (let i = 0; i + 3 < data.length; i += 4)
  {
    if (data[i + 3]! < 16) continue;
    const r = data[i]!;
    const g = data[i + 1]!;
    const b = data[i + 2]!;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const chroma = max - min;
    const l = (max + min) / 510;
    const sat = chroma === 0 ? 0 : chroma / 255 / (1 - Math.abs(2 * l - 1) || 1);
    const w = sat * sat * Math.max(0, 1 - Math.abs(l - 0.5) * 1.7) * (chroma / 255);
    total += 1;
    if (w <= 0) continue;
    let hue = max === r
      ? ((g - b) / chroma) % 6
      : max === g
        ? (b - r) / chroma + 2
        : (r - g) / chroma + 4;
    hue = (hue * 60 + 360) % 360;
    const k = Math.floor(hue / (360 / BUCKETS)) % BUCKETS;
    weight[k]! += w;
    sums[k]![0]! += r * w;
    sums[k]![1]! += g * w;
    sums[k]![2]! += b * w;
  }

  let best = 0;
  let bestScore = -1;
  for (let k = 0; k < BUCKETS; k++)
  {
    const score = weight[k]!
      + 0.5 * (weight[(k + 1) % BUCKETS]! + weight[(k + BUCKETS - 1) % BUCKETS]!);
    if (score > bestScore)
    {
      bestScore = score;
      best = k;
    }
  }
  // Too little colour: caller falls back to average wash
  if (total === 0 || bestScore / total < 0.003) return null;

  let r = 0;
  let g = 0;
  let b = 0;
  let w = 0;
  for (const k of [best, (best + 1) % BUCKETS, (best + BUCKETS - 1) % BUCKETS])
  {
    r += sums[k]![0]!;
    g += sums[k]![1]!;
    b += sums[k]![2]!;
    w += weight[k]!;
  }
  r /= w;
  g /= w;
  b /= w;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const chroma = max - min || 1;
  let hue = max === r
    ? ((g - b) / chroma) % 6
    : max === g
      ? (b - r) / chroma + 2
      : (r - g) / chroma + 4;
  hue = Math.round((hue * 60 + 360) % 360);
  // Dark UI: richer mid wash. Light UI: lighter pastel.
  const sat = darkUi ? 42 : 38;
  const light = darkUi ? 38 : 72;
  return `hsl(${hue} ${sat}% ${light}%)`;
}

/** Push average RGB toward a readable sidebar wash (not neon, not mud). */
function shapeBackground(r: number, g: number, b: number, darkUi: boolean): string
{
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (darkUi)
  {
    // Near-black icons → soft slate so shell still shifts a little
    if (luminance < 0.12)
    {
      return 'rgb(45, 55, 72)';
    }
    const k = luminance > 0.45 ? 0.45 / luminance : Math.max(0.55, 0.9);
    return `rgb(${Math.round(r * k)}, ${Math.round(g * k)}, ${Math.round(b * k)})`;
  }
  if (luminance > 0.92)
  {
    return 'rgb(226, 232, 240)';
  }
  const lift = luminance < 0.35 ? 1.35 : 1;
  const clamp = (v: number) => Math.min(230, Math.round(v * lift));
  return `rgb(${clamp(r)}, ${clamp(g)}, ${clamp(b)})`;
}

/** Clear accent from average RGB; null when icon is near-grey. */
function likeAccent(r: number, g: number, b: number): string | undefined
{
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const chroma = max - min;
  if (chroma < 18) return undefined;
  let hue: number;
  if (max === r) hue = ((g - b) / chroma) % 6;
  else if (max === g) hue = (b - r) / chroma + 2;
  else hue = (r - g) / chroma + 4;
  hue = Math.round((hue * 60 + 360) % 360);
  const lightness = (max + min) / 510;
  const saturation = chroma / 255 / (1 - Math.abs(2 * lightness - 1) || 1);
  const s = Math.round(Math.max(saturation, 0.55) * 100);
  return `hsl(${hue} ${Math.min(s, 100)}% 58%)`;
}

function prefersDarkUi(): boolean
{
  return typeof window !== 'undefined'
    && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/**
 * Sample favicon pixels for a page URL via Chrome `_favicon` (same-origin in
 * the extension page, so the canvas stays readable).
 */
async function measure(pageUrl: string): Promise<FaviconTint | null>
{
  const faviconUrl = getFaviconUrl(pageUrl);
  if (!faviconUrl) return null;

  const image = new Image();
  image.decoding = 'async';
  image.src = faviconUrl;
  try
  {
    await image.decode();
  }
  catch
  {
    return null;
  }

  // Tiny canvas: enough for colour search, cheap on tab switches
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SAMPLE_SIZE;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return null;
  context.drawImage(image, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
  const { data } = context.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE);

  let r = 0;
  let g = 0;
  let b = 0;
  let opaque = 0;
  // Average opaque pixels only (ignore fully transparent)
  for (let i = 0; i + 3 < data.length; i += 4)
  {
    const a = data[i + 3]!;
    if (a < 16) continue;
    r += data[i]!;
    g += data[i + 1]!;
    b += data[i + 2]!;
    opaque += 1;
  }
  if (opaque < 4) return null;

  r /= opaque;
  g /= opaque;
  b /= opaque;

  const darkUi = prefersDarkUi();
  const vibrant = vibrantBackground(data, darkUi);
  return {
    background: vibrant ?? shapeBackground(r, g, b, darkUi),
    accent: likeAccent(r, g, b) ?? (vibrant ? vibrant : undefined),
  };
}

/** Cached favicon tint for a page URL. Null = no usable colour. */
export function measureFaviconTint(pageUrl: string): Promise<FaviconTint | null>
{
  const key = `${CACHE_VERSION}:${pageUrl}`;
  if (cache.has(key)) return Promise.resolve(cache.get(key)!);
  return measure(pageUrl).then((tint) =>
  {
    cache.set(key, tint);
    return tint;
  });
}

/** Drop cache entry (e.g. after favicon update). */
export function clearFaviconTintCache(pageUrl?: string): void
{
  if (pageUrl)
  {
    cache.delete(`${CACHE_VERSION}:${pageUrl}`);
    return;
  }
  cache.clear();
}
