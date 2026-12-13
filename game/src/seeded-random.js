// Deterministic random stream: same seed, same garden, every run.
export function createSeededRandom(seed) {
  let state = (seed >>> 0) || 2463534242;
  return function nextRandom() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

export function shuffleWithSeed(items, random) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const held = copy[i];
    copy[i] = copy[j];
    copy[j] = held;
  }
  return copy;
}

export function pickFromSeed(items, random) {
  return items[Math.floor(random() * items.length)];
}
