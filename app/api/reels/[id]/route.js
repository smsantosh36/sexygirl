import { NextResponse } from "next/server";
import { deleteReel } from "@/lib/store";
import { isAdmin } from "@/lib/auth";

export async function DELETE(_req, { params }) {
  if (!isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    deleteReel(Number(params.id));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Delete nahi ho saka" }, { status: 500 });
  }
}
