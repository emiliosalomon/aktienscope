/**
 * Deterministischer Pseudo-Zufallsgenerator (mulberry32-artig), geseedet über
 * einen String-Hash. Damit liefern Mock-Daten für denselben Seed (z. B.
 * "AAPL-1M") bei jedem Request dieselben Werte – wichtig, damit Charts und
 * Kennzahlen beim Neuladen nicht "springen".
 */
export function createSeededRng(seed: string): () => number {
  let h = 1779033703 ^ seed.length
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }

  return function rng() {
    h = Math.imul(h ^ (h >>> 16), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    h ^= h >>> 16
    return (h >>> 0) / 4294967296
  }
}

/** Standardnormalverteilte Zufallszahl via Box-Muller-Transformation. */
export function randomGaussian(rng: () => number): number {
  const u1 = Math.max(rng(), Number.EPSILON)
  const u2 = rng()
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
}

/** Datumsstring (YYYY-MM-DD) für Tages-Seeds, die sich einmal pro Tag ändern. */
export function todaySeed(): string {
  return new Date().toISOString().slice(0, 10)
}
