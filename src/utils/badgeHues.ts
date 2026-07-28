export type BadgeHue = 'gray' | 'brand' | 'error' | 'warning' | 'success' | 'blue' | 'orange'

interface HueColors {
  bg: string
  text: string
  border: string
  dot: string
}

/** Only the hues we have exact primitive values for from the Fdx doc.
 *  (indigo/purple/pink exist in the source system but weren't extracted —
 *  add them here if a future screen needs them.) Light-mode values only:
 *  badges keep their tinted look in dark mode too, same as most Untitled
 *  UI-based products, rather than growing a parallel dark palette. */
export const BADGE_HUES: Record<BadgeHue, HueColors> = {
  gray: { bg: '#F9FAFB', text: '#344054', border: '#E4E7EC', dot: '#667085' },
  brand: { bg: '#F6EFFF', text: '#2E0066', border: '#D5B3FF', dot: '#440099' },
  error: { bg: '#FEF3F2', text: '#B42318', border: '#FECDCA', dot: '#F04438' },
  warning: { bg: '#FFFAEB', text: '#B54708', border: '#FEDF89', dot: '#F79009' },
  success: { bg: '#ECFDF3', text: '#067647', border: '#ABEFC6', dot: '#17B26A' },
  blue: { bg: '#EFF8FF', text: '#175CD3', border: '#B2DDFF', dot: '#2E90FA' },
  orange: { bg: '#FEF6EE', text: '#B93815', border: '#F9DBAF', dot: '#EF6820' },
}

/** Solid dot/icon color for a hue — same values as BADGE_HUES[hue].dot,
 *  exposed as a plain function so callers don't need to worry about
 *  missing-key type errors when indexing dynamically. */
export function hueDotColor(hue: BadgeHue): string {
  return BADGE_HUES[hue].dot
}
