import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";
import bcrypt from "bcryptjs";

const CreateDoctorSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  department: z.string().optional(),
});

export async function POST(req) {
  try {
    const body = await req.json();
    const parsed = CreateDoctorSchema.parse(body);
    const name = parsed.name;
    const email = parsed.email.toLowerCase().trim();
    const password = parsed.password;
    const department = parsed.department;

    const existing = await prisma.doctor.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { ok: false, message: "Email already in use" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const doctor = await prisma.doctor.create({
      data: { name, email, passwordHash, department, available: true },
      select: {
        id: true,
        name: true,
        email: true,
        department: true,
        available: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ ok: true, doctor }, { status: 201 });
  } catch (err) {
    if (err?.name === "ZodError") {
      return NextResponse.json(
        { ok: false, message: err.errors?.[0]?.message ?? "Invalid payload" },
        { status: 400 }
      );
    }
    console.error("POST /api/doctors error", err);
    return NextResponse.json(
      { ok: false, message: "Internal error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const [doctors, activeEntries, emergencyWaiting] = await Promise.all([
      prisma.doctor.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          department: true,
          available: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.queueEntry.findMany({
        where: { status: "in_progress", doctorId: { not: null } },
        select: { doctorId: true, priorityLevel: true },
      }),
      prisma.queueEntry.findMany({
        where: {
          status: "waiting",
          priorityLevel: "emergency",
          doctorId: { not: null },
        },
        select: { doctorId: true },
      }),
    ]);

    const busySet = new Set();
    const emergencySet = new Set();
    for (const e of activeEntries) {
      if (e.doctorId) {
        busySet.add(e.doctorId);
        if (e.priorityLevel === "emergency") emergencySet.add(e.doctorId);
      }
    }

    const hasEmergencyWaitingSet = new Set();
    for (const w of emergencyWaiting)
      if (w.doctorId) hasEmergencyWaitingSet.add(w.doctorId);

    const enriched = doctors.map((d) => {
      const isEmergency = emergencySet.has(d.id);
      const isBusy = busySet.has(d.id);
      const status = isEmergency
        ? "in_emergency"
        : isBusy
        ? "busy"
        : "available";
      return {
        ...d,
        busy: isBusy,
        status,
        hasEmergencyWaiting: hasEmergencyWaitingSet.has(d.id),
      };
    });

    return NextResponse.json({ ok: true, doctors: enriched }, { status: 200 });
  } catch (err) {
    console.error("GET /api/doctors error", err);
    return NextResponse.json(
      { ok: false, message: "Internal error" },
      { status: 500 }
    );
  }
}
