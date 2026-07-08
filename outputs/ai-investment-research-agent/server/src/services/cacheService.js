import NodeCache from "node-cache";

export const cache = new NodeCache({
  stdTTL: 60 * 10,
  checkperiod: 120,
  useClones: false
});

export async function cached(key, factory, ttlSeconds = 600) {
  const hit = cache.get(key);
  if (hit) return hit;
  const value = await factory();
  cache.set(key, value, ttlSeconds);
  return value;
}
