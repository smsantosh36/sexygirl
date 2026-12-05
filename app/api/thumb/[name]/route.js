import fs from "fs";
import path from "path";

const TYPES = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" };

export async function GET(_req, { params }) {
  const name = params.name;
  if (!/^[\w.-]+$/.test(name)) return new Response("Bad name", { status: 400 });
  try {
    const buf = fs.readFileSync(path.join(process.cwd(), "public", "thumbs", name));
    const ext = name.split(".").pop().toLowerCase();
    return new Response(buf, {
      headers: { "Content-Type": TYPES[ext] || "image/jpeg", "Cache-Control": "no-cache" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
