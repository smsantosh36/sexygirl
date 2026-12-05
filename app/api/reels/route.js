import { NextResponse } from "next/server";
import { getReels, addReel, updateReel } from "@/lib/store";
import { isAdmin } from "@/lib/auth";
import { parseVideo } from "@/lib/video";
import { autoThumb, saveBuffer, saveFromImageUrl } from "@/lib/thumb";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const limit = Math.min(Number(searchParams.get("limit")) || 20, 100);
  const cursor = Number(searchParams.get("cursor")) || null;
  return NextResponse.json(getReels({ limit, cursor }));
}

export async function POST(req) {
  if (!isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const fd = await req.formData();
  const title = (fd.get("title") || "Untitled").toString().trim();
  const url = (fd.get("url") || "").toString().trim();
  const thumbUrl = (fd.get("thumbUrl") || "").toString().trim();
  const file = fd.get("thumbFile");

  if (!/^https?:\/\//.test(url)) {
    return NextResponse.json({ error: "Sahi URL daalein (http/https)" }, { status: 400 });
  }

  const kind = parseVideo(url).type;
  if (kind === "link" || kind === "invalid") {
    return NextResponse.json(
      { error: "Ye link site par play nahi ho sakta. YouTube, Instagram, Facebook, TikTok, Vimeo ya seedha .mp4 link daalein." },
      { status: 400 }
    );
  }

  let reel;
  try {
    reel = addReel({ title, url });
  } catch {
    return NextResponse.json(
      { error: "Save nahi ho saka. Vercel par file save nahi hoti; reels local par add karke data/reels.json push karein." },
      { status: 500 }
    );
  }

  // Thumbnail: 1) upload ki hui image 2) image URL 3) khud dhoondho
  let thumb = null;
  try {
    if (file && typeof file === "object" && file.size > 0) {
      thumb = saveBuffer(Buffer.from(await file.arrayBuffer()), reel.id, file.type);
    } else if (/^https?:\/\//.test(thumbUrl)) {
      thumb = await saveFromImageUrl(thumbUrl, reel.id);
    }
    if (!thumb) thumb = await autoThumb(url, reel.id);
  } catch {}

  if (thumb) reel = updateReel(reel.id, { thumb });
  return NextResponse.json(reel, { status: 201 });
}
