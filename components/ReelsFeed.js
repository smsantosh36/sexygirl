"use client";
import { useEffect, useRef, useState } from "react";
import ReelCard from "./ReelCard";

export default function ReelsFeed({ initialItems, initialCursor }) {
  const [items, setItems] = useState(initialItems);
  const [cursor, setCursor] = useState(initialCursor);
  const [loading, setLoading] = useState(false);
  const sentinel = useRef(null);
  const busy = useRef(false);

  async function loadMore() {
    if (busy.current || !cursor) return;
    busy.current = true;
    setLoading(true);
    try {
      const res = await fetch(`/api/reels?limit=20&cursor=${cursor}`);
      const data = await res.json();
      setItems((prev) => [...prev, ...data.items]);
      setCursor(data.nextCursor);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!sentinel.current) return;
    const io = new IntersectionObserver(
      (entries) => entries[0].isIntersecting && loadMore(),
      { rootMargin: "400px" }
    );
    io.observe(sentinel.current);
    return () => io.disconnect();
  }, [cursor]);

  return (
    <>
      <div className="grid">
        {items.map((r) => (
          <ReelCard key={r.id} reel={r} />
        ))}
      </div>
      {items.length === 0 && <p className="muted">Abhi koi reel nahi hai. Dashboard se add karein.</p>}
      <div ref={sentinel} style={{ height: 1 }} />
      {loading && <p className="muted">Loading...</p>}
      {!cursor && items.length > 0 && <p className="muted">Sab reels dekh li gayi ✔</p>}
    </>
  );
}
