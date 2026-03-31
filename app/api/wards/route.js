import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request) {
  try {
    // optional priority filter (not strictly used here, but accepted)
    const url = new URL(request.url);
    const priority = url.searchParams.get("priority") ?? undefined;

    // Return all wards with their occupancy info
    const wards = await prisma.ward.findMany({ orderBy: { name: "asc" } });

    return NextResponse.json({ ok: true, wards }, { status: 200 });
  } catch (err) {
    // If the DB table doesn't exist yet (migrations not applied), return an empty list
    // This avoids crashing the receptionist UI while you run prisma migrate locally.
    try {
      const msg = (err)?.message ?? String(err);
      if (msg.includes("relation \"wards\" does not exist") || msg.includes("Table \"wards\" doesn't exist")) {
        console.warn("GET /api/wards: wards table missing, returning empty list until migrations are applied.", msg);
        return NextResponse.json({ ok: true, wards: [], message: "No wards configured (migrations pending)" }, { status: 200 });
      }
    } catch (e) {
      // fall through to generic error
    }

    console.error("GET /api/wards error", err);
    return NextResponse.json({ ok: false, message: "Internal error" }, { status: 500 });
  }
}
