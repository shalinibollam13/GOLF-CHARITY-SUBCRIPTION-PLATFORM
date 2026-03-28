import type { MatchTier } from "@/types/domain";

export function normalizeScores(scores: number[]) {
  return [...scores].sort((a, b) => a - b);
}

export function generateRandomDrawNumbers() {
  const set = new Set<number>();
  while (set.size < 5) {
    set.add(Math.floor(Math.random() * 45) + 1);
  }
  return normalizeScores([...set]);
}

export function generateAlgorithmicDrawNumbers(scores: number[]) {
  const frequency = new Map<number, number>();
  scores.forEach((score) => frequency.set(score, (frequency.get(score) ?? 0) + 1));

  const ordered = [...frequency.entries()].sort((a, b) => {
    if (a[1] === b[1]) return a[0] - b[0];
    return a[1] - b[1];
  });

  const values = ordered.map(([score]) => score);
  const result = new Set<number>();

  for (const score of values) {
    if (result.size === 5) break;
    result.add(score);
  }

  while (result.size < 5) {
    result.add(Math.floor(Math.random() * 45) + 1);
  }

  return normalizeScores([...result]);
}

export function matchCount(entryNumbers: number[], drawNumbers: number[]) {
  const drawSet = new Set(drawNumbers);
  return entryNumbers.filter((score) => drawSet.has(score)).length;
}

export function getWinningTier(matches: number): MatchTier | null {
  if (matches >= 5) return 5;
  if (matches === 4) return 4;
  if (matches === 3) return 3;
  return null;
}
