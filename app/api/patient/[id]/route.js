import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(_req, ctx) {
  const params = await ctx.params;
  const { id } = params;
  try {
    const patient = id.startsWith("P-")
      ? await prisma.patient.findUnique({ where: { humanId: id } })
      : await prisma.patient.findUnique({ where: { id } });
    if (!patient) {
      return NextResponse.json(
        { ok: false, message: "Patient not found" },
        { status: 404 }
      );
    }

    // Find the latest queue entry for this patient
    const queueEntry = await prisma.queueEntry.findFirst({
      where: {
        patientId: patient.id,
        status: { in: ["waiting", "in_progress"] },
      },
      orderBy: { createdAt: "desc" },
      include: { doctor: true, ward: true },
    });

    // Compute queue position among WAITING only, using priority then FIFO (emergency top), with simple ETA
    let queuePosition = null;
    let estimatedWaitMinutes = null;
    if (queueEntry && queueEntry.status === "waiting") {
      const items = await prisma.queueEntry.findMany({
        where: { status: "waiting" },
        include: { patient: true },
        orderBy: { createdAt: "asc" },
      });
      const emergency = items.filter((i) => i.priorityLevel === "emergency");
      const high = items.filter((i) => i.priorityLevel === "high");
      const normal = items.filter((i) => i.priorityLevel === "normal");
      const low = items.filter((i) => i.priorityLevel === "low");
      const rr = [];
      let iH = 0,
        iN = 0,
        iL = 0;
      while (iH < high.length || iN < normal.length || iL < low.length) {
        for (let k = 0; k < 3 && iH < high.length; k++) rr.push(high[iH++]);
        for (let k = 0; k < 2 && iN < normal.length; k++) rr.push(normal[iN++]);
        if (iL < low.length) rr.push(low[iL++]);
      }
      const sorted = [...emergency, ...rr];
      const idx = sorted.findIndex((e) => e.id === queueEntry.id);
      queuePosition = idx >= 0 ? idx + 1 : null;

      // Rough estimated wait time: assume AVG minutes per consult.
      // Matches the ordering used in /api/queue
      const AVG = Number(process.env.AVG_CONSULT_MINUTES ?? 15);
      if (queuePosition) {
        estimatedWaitMinutes = Math.max(0, (queuePosition - 1) * AVG);
      }
    }

    return NextResponse.json(
      {
        ok: true,
        patient,
        assignedDoctor: queueEntry?.doctor ?? null,
        assignedWard: queueEntry?.ward ?? null,
        queuePosition,
        estimatedWaitMinutes,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("GET /api/patient/[id] error", err);
    return NextResponse.json(
      { ok: false, message: "Internal error" },
      { status: 500 }
    );
  }
}
