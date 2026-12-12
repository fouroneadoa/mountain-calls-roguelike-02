// Seeded RNG: one seed drives quest variant, region layout and foe rolls,
// so a run is fully reproducible from its seed number.
export function makeRng(seed) {
  let s = (seed >>> 0) || 73109;
  const next = () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
  };
}
export function seedFromUrl() {
  const q = new URLSearchParams(location.search);
  const n = parseInt(q.get('seed') || '73109', 10);
  return Number.isFinite(n) ? n : 73109;
}
