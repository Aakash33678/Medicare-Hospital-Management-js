import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const CreatePatientSchema = z.object({
  name: z.string().min(1),
  age: z.number().int().min(0),
  gender: z.string().min(1),
  symptoms: z.string().optional().nullable(),
  priorityLevel: z
    .enum(["emergency", "high", "normal", "low"])
    .default("normal"),
  doctorId: z.string().optional().nullable(),
  wardId: z.string().optional().nullable(),
});

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, age, gender, symptoms, priorityLevel, doctorId, wardId } =
      CreatePatientSchema.parse(body);

    const count = await prisma.patient.count();
    const humanId = `P-${(1000 + count + 1).toString()}`;
    const patient = await prisma.patient.create({
      data: {
        name,
        age,
        gender,
        symptoms: symptoms ?? undefined,
        priorityLevel,
        humanId,
      },
    });

    let queueEntry = null;
    if (wardId) {
      // verify ward capacity
      const ward = await prisma.ward.findUnique({ where: { id: wardId } });
      if (!ward) {
        return NextResponse.json({ ok: false, message: "Ward not found" }, { status: 400 });
      }
      if (ward.occupied >= ward.capacity) {
        return NextResponse.json({ ok: false, message: "Selected ward is full" }, { status: 400 });
      }

      // Create queue entry and increment ward occupancy atomically
      const created = await prisma.$transaction([
        prisma.queueEntry.create({
          data: {
            patientId: patient.id,
            priorityLevel,
            status: "waiting",
            doctorId: doctorId ?? undefined,
            wardId: wardId,
          },
        }),
        prisma.ward.update({ where: { id: wardId }, data: { occupied: { increment: 1 } } }),
      ]);

      // fetch the created entry with relations
      queueEntry = await prisma.queueEntry.findUnique({
        where: { id: (created[0]).id },
        include: { patient: true, doctor: true, ward: true },
      });
    } else {
      queueEntry = await prisma.queueEntry.create({
        data: {
          patientId: patient.id,
          priorityLevel,
          status: "waiting",
          doctorId: doctorId ?? undefined,
        },
        include: { patient: true, doctor: true },
      });
    }

    return NextResponse.json(
      { ok: true, patient, queueEntry },
      { status: 201 }
    );
  } catch (err) {
    if (err?.name === "ZodError") {
      return NextResponse.json(
        { ok: false, message: err.errors?.[0]?.message ?? "Invalid payload" },
        { status: 400 }
      );
    }
    console.error("POST /api/patients error", err);
    return NextResponse.json(
      { ok: false, message: "Internal error" },
      { status: 500 }
    );
  }
}
