import Link from "next/link";
import { getReels } from "@/lib/store";
import ReelsFeed from "@/components/ReelsFeed";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { items, nextCursor } = getReels({ limit: 20 });

  return (
    <main className="wrap">
      <header className="top">
        <h1>🎬 Reels</h1>
        <Link href="/dashboard">Dashboard</Link>
      </header>
      <ReelsFeed initialItems={items} initialCursor={nextCursor} />
    </main>
  );
}
