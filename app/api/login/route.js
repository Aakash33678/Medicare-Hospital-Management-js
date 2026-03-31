// Note: In production, use secure sessions. Patients do not log in.
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";
import bcrypt from "bcryptjs";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req) {
  try {
    const body = await req.json();
    const { email: rawEmail, password } = LoginSchema.parse(body);
    const email = rawEmail.toLowerCase().trim();

    const doctor = await prisma.doctor.findUnique({ where: { email } });
    if (!doctor)
      return NextResponse.json(
        { ok: false, message: "Invalid credentials" },
        { status: 401 }
      );

    const ok = await bcrypt.compare(password, doctor.passwordHash);
    if (!ok)
      return NextResponse.json(
        { ok: false, message: "Invalid credentials" },
        { status: 401 }
      );

    // Placeholder: In a real app, set a secure session/cookie or JWT here
    return NextResponse.json({
      ok: true,
      doctor: { id: doctor.id, name: doctor.name, email: doctor.email },
    });
  } catch (err) {
    if (err?.name === "ZodError") {
      return NextResponse.json(
        { ok: false, message: err.errors?.[0]?.message ?? "Invalid payload" },
        { status: 400 }
      );
    }
    console.error("POST /api/login error", err);
    return NextResponse.json(
      { ok: false, message: "Internal error" },
      { status: 500 }
    );
  }
}
