import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const PatchSchema = z.object({
  status: z.enum(["in_progress", "done"]),
  doctorId: z.string().optional(),
  priorityLevel: z.enum(["emergency", "high", "normal", "low"]).optional(),
  notes: z.string().optional(),
});

export async function PATCH(req, { params }) {
  const { id } = await params;
  try {
    const body = await req.json();
    const { status, doctorId, priorityLevel, notes } = PatchSchema.parse(body);

    // Update QueueEntry (status, doctorId, optional priority change)
    const updated = await prisma.queueEntry.update({
      where: { id },
      data: {
        status,
        doctorId: doctorId ?? undefined,
        priorityLevel: priorityLevel ?? undefined,
      },
      include: { patient: true, doctor: true },
    });

    // Create/close Consultation records
    if (status === "in_progress" && doctorId) {
      await prisma.consultation.create({
        data: { doctorId, patientId: updated.patientId, startTime: new Date() },
      });
    }
    if (status === "done") {
      // End the most recent open consultation for this patient/doctor
      await prisma.consultation.updateMany({
        where: {
          patientId: updated.patientId,
          doctorId: updated.doctorId ?? undefined,
          endTime: null,
        },
        data: { endTime: new Date(), ...(notes ? { notes } : {}) },
      });
    }

    // Toggle doctor availability: a doctor is considered busy if they have any in_progress entries
    if (updated.doctorId) {
      const activeForDoctor = await prisma.queueEntry.count({
        where: { status: "in_progress", doctorId: updated.doctorId },
      });
      await prisma.doctor.update({
        where: { id: updated.doctorId },
        data: { available: activeForDoctor === 0 },
      });
    }

    return NextResponse.json(
      { ok: true, queueEntry: updated },
      { status: 200 }
    );
  } catch (err) {
    if (err?.name === "ZodError") {
      return NextResponse.json(
        { ok: false, message: err.errors?.[0]?.message ?? "Invalid payload" },
        { status: 400 }
      );
    }
    console.error("PATCH /api/queue/[id] error", err);
    return NextResponse.json(
      { ok: false, message: "Internal error" },
      { status: 500 }
    );
  }
}
