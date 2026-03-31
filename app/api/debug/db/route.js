import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    // Attempt to connect and disconnect to test runtime connectivity
    await prisma.$connect();
    await prisma.$disconnect();
    return NextResponse.json({ ok: true, message: "Prisma connected from Next server process" });
  } catch (err) {
    // Avoid returning sensitive connection strings; return a generic message and log details server-side
    console.error("/api/debug/db connectivity error:", err?.message ?? err);
    return NextResponse.json({ ok: false, message: "Prisma cannot connect from Next server process" }, { status: 503 });
  }
}
