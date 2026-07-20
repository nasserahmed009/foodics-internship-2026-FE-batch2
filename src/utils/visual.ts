const PALETTE: [string, string][] = [
  ['#FEF6EE', '#B93815'],
  ['#ECFDF3', '#067647'],
  ['#FEF3F2', '#B42318'],
  ['#FEFBE8', '#A15C07'],
  ['#EFF8FF', '#175CD3'],
  ['#F4F3FF', '#5925DC'],
  ['#FDF2FA', '#C11574'],
  ['#F0F9FF', '#026AA2'],
]

/** Deterministic pastel/foreground pair for a category, so product tiles
 *  get a stable tint without the API needing to expose a color field. */
export function categoryColor(categoryId: number): [string, string] {
  return PALETTE[categoryId % PALETTE.length]
}

export function initials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
}
