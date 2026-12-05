import { NextResponse } from "next/server";
import { checkPassword, setAuthCookie, clearAuthCookie, isAdmin } from "@/lib/auth";

export async function GET() {
  return NextResponse.json({ admin: isAdmin() });
}

export async function POST(req) {
  const { password } = await req.json();
  if (!checkPassword(password)) {
    return NextResponse.json({ error: "Galat password" }, { status: 401 });
  }
  setAuthCookie();
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  clearAuthCookie();
  return NextResponse.json({ ok: true });
}
