import { mkdir, readFile, writeFile } from 'fs/promises';
import path from 'path';

const CACHE_DIR = path.join(process.cwd(), '.cache');
const CACHE_FILE = path.join(CACHE_DIR, 'trials-cache.json');
const CACHE_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000; // two weeks

async function ensureCacheFile() {
  await mkdir(CACHE_DIR, { recursive: true });
  try {
    await readFile(CACHE_FILE, 'utf8');
  } catch {
    const empty = { entries: {} };
    await writeFile(CACHE_FILE, JSON.stringify(empty, null, 2), 'utf8');
  }
}

async function readCache() {
  await ensureCacheFile();
  try {
    const raw = await readFile(CACHE_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return { entries: {} };
  }
}

async function writeCache(cache) {
  await ensureCacheFile();
  await writeFile(CACHE_FILE, JSON.stringify(cache, null, 2), 'utf8');
}

export async function getCacheEntry(key) {
  const cache = await readCache();
  return cache.entries?.[key] ?? null;
}

export async function setCacheEntry(key, data) {
  const cache = await readCache();
  cache.entries = cache.entries ?? {};
  cache.entries[key] = {
    timestamp: Date.now(),
    data,
  };
  await writeCache(cache);
  return cache.entries[key];
}

export function isCacheEntryFresh(entry) {
  if (!entry) return false;
  return Date.now() - entry.timestamp < CACHE_MAX_AGE_MS;
}

export const CACHE_MAX_AGE = CACHE_MAX_AGE_MS;
