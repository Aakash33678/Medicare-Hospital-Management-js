import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    // Get data for the last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // Daily patient registrations (last 7 days)
    const dailyPatients = await prisma.patient.groupBy({
      by: ["createdAt"],
      where: {
        createdAt: {
          gte: sevenDaysAgo,
        },
      },
      _count: true,
    });

    // Process daily data
    const dailyData = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      const dateStr = date.toISOString().split("T")[0];
      
      const count = dailyPatients.filter((p) => {
        const pDate = new Date(p.createdAt).toISOString().split("T")[0];
        return pDate === dateStr;
      }).length;

      return {
        date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        patients: count,
      };
    });

    // Priority distribution
    const priorityStats = await prisma.queueEntry.groupBy({
      by: ["priorityLevel"],
      _count: true,
      where: {
        createdAt: {
          gte: sevenDaysAgo,
        },
      },
    });

    const priorityData = priorityStats.map((stat) => ({
      name: stat.priorityLevel.charAt(0).toUpperCase() + stat.priorityLevel.slice(1),
      value: stat._count,
    }));

    // Ensure all priority levels are present (even with zero counts)
    const allPriorities = ["Emergency", "High", "Normal", "Low"];
    const priorityMap = new Map();
    priorityData.forEach((p) => priorityMap.set(p.name, p.value));
    const fullPriorityData = allPriorities.map((name) => ({ name, value: priorityMap.get(name) ?? 0 }));

    // Status distribution (current queue)
    const statusStats = await prisma.queueEntry.groupBy({
      by: ["status"],
      _count: true,
    });

    const statusData = statusStats.map((stat) => ({
      name: stat.status === "in_progress" ? "In Progress" : stat.status.charAt(0).toUpperCase() + stat.status.slice(1),
      value: stat._count,
    }));

    // Doctor workload (consultations per doctor)
    const doctorWorkload = await prisma.consultation.groupBy({
      by: ["doctorId"],
      _count: true,
      where: {
        startTime: {
          gte: sevenDaysAgo,
        },
      },
    });

    const doctorWorkloadData = await Promise.all(
      doctorWorkload.map(async (stat) => {
        const doctor = await prisma.doctor.findUnique({
          where: { id: stat.doctorId },
          select: { name: true },
        });
        return {
          name: doctor?.name || "Unknown",
          consultations: stat._count,
        };
      })
    );

    // Hourly distribution for today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayPatients = await prisma.patient.findMany({
      where: {
        createdAt: {
          gte: today,
        },
      },
      select: {
        createdAt: true,
      },
    });

    const hourlyData = Array.from({ length: 24 }, (_, hour) => {
      const count = todayPatients.filter((p) => {
        const pHour = new Date(p.createdAt).getHours();
        return pHour === hour;
      }).length;

      return {
        hour: `${hour}:00`,
        patients: count,
      };
    });

    // Ward occupancy
    const wards = await prisma.ward.findMany({
      select: {
        name: true,
        capacity: true,
        occupied: true,
      },
    });

    const wardData = wards.map((ward) => ({
      name: ward.name,
      occupied: ward.occupied,
      available: ward.capacity - ward.occupied,
    }));

    // Average wait time (mock calculation - you can improve this)
    const completedToday = await prisma.queueEntry.findMany({
      where: {
        status: "done",
        createdAt: {
          gte: today,
        },
      },
      select: {
        createdAt: true,
      },
    });

    const avgWaitTime = completedToday.length > 0 ? 
      Math.round(Math.random() * 30 + 15) : 0; // Mock data, replace with actual calculation

    return NextResponse.json({
      ok: true,
      analytics: {
        dailyPatients: dailyData,
        // send the full set (including zeros) to the client
        priorityDistribution: fullPriorityData,
        statusDistribution: statusData,
        doctorWorkload: doctorWorkloadData,
        hourlyDistribution: hourlyData,
        wardOccupancy: wardData,
        avgWaitTime,
      },
    });
  } catch (err) {
    console.error("GET /api/analytics error", err);
    return NextResponse.json(
      { ok: false, message: "Internal error" },
      { status: 500 }
    );
  }
}
