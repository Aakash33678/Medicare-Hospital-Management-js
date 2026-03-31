import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const [
      patientsToday,
      waitingCount,
      inConsultCount,
      activeAssignments,
      totalDoctors,
    ] = await Promise.all([
      prisma.patient.count({
        where: {
          createdAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lt: new Date(new Date().setHours(24, 0, 0, 0)),
          },
        },
      }),
      prisma.queueEntry.count({ where: { status: "waiting" } }),
      prisma.queueEntry.count({ where: { status: "in_progress" } }),
      prisma.queueEntry.groupBy({
        by: ["doctorId"],
        where: { status: "in_progress", doctorId: { not: null } },
      }),
      prisma.doctor.count(),
    ]);

    // Doctors not currently in an active assignment are considered available
    const busyDoctorIds = new Set(
      (activeAssignments ?? []).map((r) => r.doctorId).filter(Boolean)
    );
    const availableDoctors = totalDoctors - busyDoctorIds.size;

    return NextResponse.json(
      {
        ok: true,
        stats: {
          totalToday: patientsToday,
          waiting: waitingCount,
          inConsult: inConsultCount,
          availableDoctors,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("GET /api/dashboard error", err);
    return NextResponse.json(
      { ok: false, message: "Internal error" },
      { status: 500 }
    );
  }
}
