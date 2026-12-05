"use client";
import { useState } from "react";
import { parseVideo } from "@/lib/video";

export default function ReelCard({ reel }) {
  const [playing, setPlaying] = useState(false);
  const v = parseVideo(reel.url);
  const thumb = reel.thumb || v.thumb;

  // Unknown link: embed nahi ho sakta, naye tab me khulega
  if (v.type === "link" || v.type === "invalid") {
    return (
      <div className="card">
        <div className="frame">
          <a className="thumb ph" href={v.href} target="_blank" rel="noopener noreferrer">
            {reel.thumb && <img src={reel.thumb} alt={reel.title} loading="lazy" />}
            {!reel.thumb && <span className="label">{v.label}</span>}
            <span className="play">↗</span>
          </a>
        </div>
        <p className="title">{reel.title}</p>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="frame">
        {playing ? (
          v.type === "file" ? (
            <video src={v.src} controls autoPlay playsInline />
          ) : (
            <iframe
              src={v.embed}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              scrolling="no"
            />
          )
        ) : (
          <button className="thumb ph" onClick={() => setPlaying(true)} aria-label="Play">
            {thumb ? (
              <img src={thumb} alt={reel.title} loading="lazy" />
            ) : v.type === "file" ? (
              <video src={v.src + "#t=0.5"} preload="metadata" muted playsInline />
            ) : (
              <span className="label">{v.label}</span>
            )}
            <span className="play">▶</span>
          </button>
        )}
      </div>
      <p className="title">{reel.title}</p>
    </div>
  );
}
