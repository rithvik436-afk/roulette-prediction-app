export type RouletteNumber = number;

export const EUROPEAN_WHEEL = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
];

export const RED_NUMBERS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];

export function getNumberColor(n: number): 'red' | 'black' | 'green' {
  if (n === 0) return 'green';
  return RED_NUMBERS.includes(n) ? 'red' : 'black';
}

export function getDozen(n: number): number {
  if (n === 0) return 0;
  if (n <= 12) return 1;
  if (n <= 24) return 2;
  return 3;
}

export function getColumn(n: number): number {
  if (n === 0) return 0;
  return (n - 1) % 3 + 1;
}

export function getPrediction(history: RouletteNumber[]) {
  if (history.length === 0) return null;

  const last = history[history.length - 1];
  const lastIndex = EUROPEAN_WHEEL.indexOf(last);

  // 1. Neighbors Method
  const neighbors = [
    EUROPEAN_WHEEL[(lastIndex - 1 + 37) % 37],
    EUROPEAN_WHEEL[(lastIndex + 1) % 37],
    EUROPEAN_WHEEL[(lastIndex - 2 + 37) % 37],
    EUROPEAN_WHEEL[(lastIndex + 2) % 37],
  ];

  // 2. Opposite Method
  const oppositeIndex = (lastIndex + 18) % 37;
  const opposite = EUROPEAN_WHEEL[oppositeIndex];
  const oppositeNeighbors = [
    EUROPEAN_WHEEL[(oppositeIndex - 1 + 37) % 37],
    EUROPEAN_WHEEL[(oppositeIndex + 1) % 37],
  ];

  // 3. Reverse Method
  let reverse: number | null = null;
  const lastStr = last.toString();
  if (lastStr.length === 2) {
    const revNum = parseInt(lastStr.split('').reverse().join(''));
    if (revNum <= 36) reverse = revNum;
  }

  // 4. Bracket Close Method (Look for gaps in history)
  let bracket: number[] = [];
  if (history.length >= 2) {
    const prev = history[history.length - 2];
    if (Math.abs(last - prev) === 2) {
      bracket.push((last + prev) / 2);
    }
  }

  // Combine and score
  const candidates = new Map<number, number>();
  
  const add = (num: number, weight: number) => {
    candidates.set(num, (candidates.get(num) || 0) + weight);
  };

  neighbors.forEach(n => add(n, 3));
  add(opposite, 5);
  oppositeNeighbors.forEach(n => add(n, 2));
  if (reverse !== null) add(reverse, 4);
  bracket.forEach(n => add(n, 6));

  // Frequency analysis
  const frequency = history.reduce((acc, n) => {
    acc[n] = (acc[n] || 0) + 1;
    return acc;
  }, {} as Record<number, number>);

  Object.entries(frequency).forEach(([num, count]) => {
    add(parseInt(num), count * 0.5);
  });

  const sorted = Array.from(candidates.entries())
    .sort((a, b) => b[1] - a[1])
    .filter(([num]) => num !== last) // Filter out the current last number
    .map(([num]) => num);

  return {
    top3: sorted.slice(0, 3),
    backup6: sorted.slice(3, 9),
    recommendedDozen: getDozen(sorted[0]),
    recommendedColumn: getColumn(sorted[0]),
  };
}

export function getStats(history: RouletteNumber[]) {
  const counts = new Array(37).fill(0);
  const dozenCounts = [0, 0, 0, 0]; // 0, 1st, 2nd, 3rd
  const columnCounts = [0, 0, 0, 0]; // 0, 1st, 2nd, 3rd

  history.forEach(n => {
    counts[n]++;
    dozenCounts[getDozen(n)]++;
    columnCounts[getColumn(n)]++;
  });

  const sortedByFreq = counts
    .map((count, num) => ({ num, count }))
    .sort((a, b) => b.count - a.count);

  const hot = sortedByFreq.slice(0, 5).filter(n => n.count > 0).map(n => n.num);
  const cold = sortedByFreq.slice(-5).map(n => n.num);

  const repeats = history.filter((num, idx) => history.indexOf(num) !== idx);
  const uniqueRepeats = Array.from(new Set(repeats)).slice(-5);

  return {
    hot,
    cold,
    uniqueRepeats,
    dozenFreq: dozenCounts.slice(1),
    columnFreq: columnCounts.slice(1),
    totalSpins: history.length,
  };
}