import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const [inProgress, completedToday] = await Promise.all([
      prisma.queueEntry.findMany({
        where: { status: "in_progress" },
        include: { patient: true, doctor: true },
        orderBy: { createdAt: "asc" },
      }),
      prisma.consultation.findMany({
        where: {
          endTime: { not: null },
          startTime: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lt: new Date(new Date().setHours(24, 0, 0, 0)),
          },
        },
        include: { patient: true, doctor: true },
        orderBy: { endTime: "desc" },
      }),
    ]);

    return NextResponse.json(
      { ok: true, inProgress, completedToday },
      { status: 200 }
    );
  } catch (err) {
    console.error("GET /api/consultations error", err);
    return NextResponse.json(
      { ok: false, message: "Internal error" },
      { status: 500 }
    );
  }
}
