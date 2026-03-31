import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const doctorId = url.searchParams.get("doctorId");
    const onlyStatus = url.searchParams.get("status");
    // Build the queue with Priority Round Robin ordering and simple ETA per item
    const [active, waiting] = await Promise.all([
      prisma.queueEntry.findMany({
        where: { status: "in_progress", ...(doctorId ? { doctorId } : {}) },
        include: { patient: true, doctor: true },
        orderBy: { createdAt: "asc" },
      }),
      prisma.queueEntry.findMany({
        where: { status: "waiting", ...(doctorId ? { doctorId } : {}) },
        include: { patient: true, doctor: true },
        orderBy: { createdAt: "asc" },
      }),
    ]);

    // Emergency first list (FIFO among emergency)
    const emergency = waiting.filter((i) => i.priorityLevel === "emergency");
    const high = waiting.filter((i) => i.priorityLevel === "high");
    const normal = waiting.filter((i) => i.priorityLevel === "normal");
    const low = waiting.filter((i) => i.priorityLevel === "low");

    // Batch scheduling: 3 high, then 2 normal, then 1 low, repeat
    const rr = [];
    let iH = 0,
      iN = 0,
      iL = 0;
    while (iH < high.length || iN < normal.length || iL < low.length) {
      // take up to 3 highs
      for (let k = 0; k < 3 && iH < high.length; k++) rr.push(high[iH++]);
      // then up to 2 normals
      for (let k = 0; k < 2 && iN < normal.length; k++) rr.push(normal[iN++]);
      // then up to 1 low
      if (iL < low.length) rr.push(low[iL++]);
    }

    const ordered = [...active, ...emergency, ...rr];

    // If requesting only waiting, filter to waiting entries
    const finalOrdered =
      onlyStatus === "waiting"
        ? ordered.filter((i) => i.status === "waiting")
        : ordered;

    // Estimated wait time per item (simple model): each waiting item adds AVG minutes cumulatively
    const AVG = Number(process.env.AVG_CONSULT_MINUTES ?? 15);
    let cumulative = 0;
    const annotated = finalOrdered.map((item) => {
      if (item.status === "in_progress")
        return { ...item, etaMinutes: 0 };
      const eta = cumulative;
      cumulative += AVG;
      return { ...item, etaMinutes: eta };
    });

    return NextResponse.json({ ok: true, items: annotated }, { status: 200 });
  } catch (err) {
    console.error("GET /api/queue error", err);
    return NextResponse.json(
      { ok: false, message: "Internal error", items: [] },
      { status: 500 }
    );
  }
}
