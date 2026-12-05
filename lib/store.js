import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "reels.json");

function readAll() {
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch {
    return [];
  }
}

function writeAll(list) {
  fs.writeFileSync(FILE, JSON.stringify(list, null, 2));
}

// newest pehle; cursor = last id jo dikh chuki hai
export function getReels({ limit = 20, cursor = null } = {}) {
  const all = readAll().sort((a, b) => b.id - a.id);
  let start = 0;
  if (cursor) {
    const idx = all.findIndex((r) => r.id === cursor);
    start = idx === -1 ? all.length : idx + 1;
  }
  const items = all.slice(start, start + limit);
  const hasMore = start + limit < all.length;
  return { items, nextCursor: hasMore ? items[items.length - 1].id : null };
}

export function addReel({ title, url }) {
  const all = readAll();
  const id = all.reduce((m, r) => Math.max(m, r.id), 0) + 1;
  const reel = { id, title, url, createdAt: new Date().toISOString() };
  all.push(reel);
  writeAll(all);
  return reel;
}

export function deleteReel(id) {
  writeAll(readAll().filter((r) => r.id !== id));
}

export function updateReel(id, patch) {
  const all = readAll();
  const i = all.findIndex((r) => r.id === id);
  if (i === -1) return null;
  all[i] = { ...all[i], ...patch };
  writeAll(all);
  return all[i];
}
