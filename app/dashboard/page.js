"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function Dashboard() {
  const [admin, setAdmin] = useState(null);
  const [password, setPassword] = useState("");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [thumbUrl, setThumbUrl] = useState("");
  const [thumbFile, setThumbFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [reels, setReels] = useState([]);
  const [msg, setMsg] = useState("");

  async function loadReels() {
    const res = await fetch("/api/reels?limit=100");
    const data = await res.json();
    setReels(data.items || []);
  }

  useEffect(() => {
    fetch("/api/login").then((r) => r.json()).then((d) => {
      setAdmin(d.admin);
      if (d.admin) loadReels();
    });
  }, []);

  async function login(e) {
    e.preventDefault();
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      setAdmin(true);
      setMsg("");
      loadReels();
    } else setMsg("Galat password");
  }

  async function logout() {
    await fetch("/api/login", { method: "DELETE" });
    setAdmin(false);
  }

  async function add(e) {
    e.preventDefault();
    setSaving(true);
    setMsg("Save ho rahi hai, thumbnail dhoondh rahe hain...");
    const fd = new FormData();
    fd.append("title", title);
    fd.append("url", url);
    fd.append("thumbUrl", thumbUrl);
    if (thumbFile) fd.append("thumbFile", thumbFile);
    const res = await fetch("/api/reels", { method: "POST", body: fd });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      setTitle("");
      setUrl("");
      setThumbUrl("");
      setThumbFile(null);
      e.target.reset();
      setMsg(data.thumb ? "Reel add ho gayi, thumbnail mil gaya ✔" : "Reel add ho gayi, lekin thumbnail nahi mila. Image upload karke dobara add karein.");
      loadReels();
    } else setMsg(data.error || "Error");
  }

  async function remove(id) {
    if (!confirm("Delete karni hai?")) return;
    await fetch(`/api/reels/${id}`, { method: "DELETE" });
    loadReels();
  }

  if (admin === null) return <main className="wrap"><p className="muted">Loading...</p></main>;

  if (!admin)
    return (
      <main className="wrap narrow">
        <h1>Dashboard Login</h1>
        <form onSubmit={login} className="form">
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button>Login</button>
        </form>
        {msg && <p className="err">{msg}</p>}
      </main>
    );

  return (
    <main className="wrap narrow">
      <header className="top">
        <h1>Dashboard</h1>
        <div>
          <Link href="/">Home</Link> · <a href="#" onClick={(e) => { e.preventDefault(); logout(); }}>Logout</a>
        </div>
      </header>

      <form onSubmit={add} className="form">
        <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input placeholder="Video URL (YouTube / Instagram / Facebook / TikTok / Vimeo / .mp4)" value={url} onChange={(e) => setUrl(e.target.value)} required />
        <input placeholder="Thumbnail image URL (optional)" value={thumbUrl} onChange={(e) => setThumbUrl(e.target.value)} />
        <label className="muted" style={{ textAlign: "left", padding: 0 }}>
          Ya thumbnail image upload karein (optional)
          <input type="file" accept="image/*" onChange={(e) => setThumbFile(e.target.files[0] || null)} />
        </label>
        <button disabled={saving}>{saving ? "Wait..." : "Add Reel"}</button>
      </form>
      {msg && <p className="muted">{msg}</p>}

      <h2>Sab Reels ({reels.length})</h2>
      <ul className="list">
        {reels.map((r) => (
          <li key={r.id}>
            {r.thumb && <img src={r.thumb} alt="" width="40" height="70" style={{ objectFit: "cover", borderRadius: 4 }} />}
            <span style={{ flex: 1 }}><b>{r.title}</b><br /><small>{r.url}</small></span>
            <button className="danger" onClick={() => remove(r.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
