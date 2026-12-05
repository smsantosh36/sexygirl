// URL se platform pehchano aur embed link banao
const LABELS = {
  youtube: "YouTube",
  instagram: "Instagram",
  facebook: "Facebook",
  tiktok: "TikTok",
  vimeo: "Vimeo",
};

export function parseVideo(url) {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^(www\.|m\.)/, "");
    const parts = u.pathname.split("/").filter(Boolean);

    // YouTube (watch, youtu.be, shorts, embed)
    if (host === "youtu.be" || host.endsWith("youtube.com")) {
      let id = null;
      if (host === "youtu.be") id = parts[0];
      else if (["shorts", "embed", "live"].includes(parts[0])) id = parts[1];
      else id = u.searchParams.get("v");
      if (id) {
        return {
          type: "youtube",
          label: LABELS.youtube,
          thumb: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
          embed: `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&playsinline=1`,
        };
      }
    }

    // Instagram (reel, reels, p, tv)
    if (host.endsWith("instagram.com")) {
      const i = parts.findIndex((p) => ["reel", "reels", "p", "tv"].includes(p));
      if (i !== -1 && parts[i + 1]) {
        const kind = parts[i] === "reels" ? "reel" : parts[i];
        return {
          type: "instagram",
          label: LABELS.instagram,
          embed: `https://www.instagram.com/${kind}/${parts[i + 1]}/embed`,
        };
      }
    }

    // Facebook (watch, reel, videos, fb.watch)
    if (host.endsWith("facebook.com") || host === "fb.watch") {
      return {
        type: "facebook",
        label: LABELS.facebook,
        embed: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
          url
        )}&show_text=false&autoplay=true`,
      };
    }

    // TikTok (lamba link: /@user/video/ID)
    if (host.endsWith("tiktok.com")) {
      const i = parts.indexOf("video");
      if (i !== -1 && parts[i + 1]) {
        return {
          type: "tiktok",
          label: LABELS.tiktok,
          embed: `https://www.tiktok.com/embed/v2/${parts[i + 1]}`,
        };
      }
    }

    // Vimeo
    if (host === "vimeo.com") {
      const id = parts.find((p) => /^\d+$/.test(p));
      if (id) {
        return {
          type: "vimeo",
          label: LABELS.vimeo,
          embed: `https://player.vimeo.com/video/${id}?autoplay=1`,
        };
      }
    }

    // Direct video file
    if (/\.(mp4|webm|ogg|mov|m4v)$/i.test(u.pathname)) {
      return { type: "file", label: "Video", src: url };
    }

    // Baaki sab: link kholne ka button
    return { type: "link", label: u.hostname, href: url };
  } catch {
    return { type: "invalid", label: "Invalid", href: url };
  }
}
