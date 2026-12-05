import fs from "fs";
import path from "path";

const DIR = path.join(process.cwd(), "public", "thumbs");
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

async function timedFetch(url, opts = {}, ms = 8000) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try {
    return await fetch(url, {
      ...opts,
      signal: c.signal,
      headers: { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9", ...(opts.headers || {}) },
    });
  } finally {
    clearTimeout(t);
  }
}

const decode = (s) => s.replace(/&amp;/g, "&").replace(/\\u0026/g, "&").replace(/\\\//g, "/");

function ogImage(html) {
  const a = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i);
  const b = html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
  const m = a || b;
  return m ? decode(m[1]) : null;
}

// Page se thumbnail ka link dhoondho (best effort, kabhi fail ho sakta hai)
async function findThumbUrl(url) {
  const u = new URL(url);
  const host = u.hostname.replace(/^(www\.|m\.)/, "");

  try {
    if (host.endsWith("tiktok.com")) {
      const r = await timedFetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`);
      if (r.ok) return (await r.json()).thumbnail_url || null;
    }
    if (host === "vimeo.com") {
      const r = await timedFetch(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent(url)}`);
      if (r.ok) return (await r.json()).thumbnail_url || null;
    }
    if (host.endsWith("instagram.com")) {
      const base = url.split("?")[0].replace(/\/?$/, "/");
      const r = await timedFetch(base + "embed/captioned/");
      if (r.ok) {
        const html = await r.text();
        const img = html.match(/class=["']EmbeddedMediaImage["'][^>]*src=["']([^"']+)["']/i);
        if (img) return decode(img[1]);
        const du = html.match(/"display_url":"([^"]+)"/);
        if (du) return decode(du[1]);
      }
    }
    // Facebook aur baaki: og:image
    const r = await timedFetch(url, { redirect: "follow" });
    if (r.ok) return ogImage(await r.text());
  } catch {}
  return null;
}

function extFor(type) {
  if (type?.includes("png")) return "png";
  if (type?.includes("webp")) return "webp";
  return "jpg";
}

export function saveBuffer(buf, id, type) {
  fs.mkdirSync(DIR, { recursive: true });
  const name = `${id}.${extFor(type)}`;
  fs.writeFileSync(path.join(DIR, name), buf);
  return `/thumbs/${name}?v=${Date.now()}`;
}

export async function saveFromImageUrl(imgUrl, id) {
  try {
    const r = await timedFetch(imgUrl);
    if (!r.ok) return null;
    const type = r.headers.get("content-type") || "";
    if (!type.startsWith("image/")) return null;
    return saveBuffer(Buffer.from(await r.arrayBuffer()), id, type);
  } catch {
    return null;
  }
}

export async function autoThumb(url, id) {
  const imgUrl = await findThumbUrl(url);
  return imgUrl ? saveFromImageUrl(imgUrl, id) : null;
}
