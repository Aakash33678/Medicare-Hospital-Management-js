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

    const receptionist = await prisma.receptionist.findUnique({ where: { email } });
    if (!receptionist) {
      if (process.env.DEV_VERBOSE_AUTH === "1") {
        // dev-only hint for debugging (no sensitive data)
        console.log(`[DEV_AUTH] receptionist not found for email=${email}`);
        return NextResponse.json({ ok: false, message: "Invalid credentials", reason: "not_found" }, { status: 401 });
      }
      return NextResponse.json({ ok: false, message: "Invalid credentials" }, { status: 401 });
    }

    const ok = await bcrypt.compare(password, receptionist.passwordHash);
    if (!ok) {
      if (process.env.DEV_VERBOSE_AUTH === "1") {
        console.log(`[DEV_AUTH] password mismatch for email=${email}`);
        return NextResponse.json({ ok: false, message: "Invalid credentials", reason: "bad_password" }, { status: 401 });
      }
      return NextResponse.json({ ok: false, message: "Invalid credentials" }, { status: 401 });
    }

    if (process.env.DEV_VERBOSE_AUTH === "1") {
      console.log(`[DEV_AUTH] login success for email=${email} id=${receptionist.id}`);
    }

    return NextResponse.json({ ok: true, receptionist: { id: receptionist.id, name: receptionist.name, email: receptionist.email } });
  } catch (err) {
    if (err?.name === "ZodError") {
      return NextResponse.json({ ok: false, message: err.errors?.[0]?.message ?? "Invalid payload" }, { status: 400 });
    }
    console.error("POST /api/receptionist/login error", err);
    return NextResponse.json({ ok: false, message: "Internal error" }, { status: 500 });
  }
}
