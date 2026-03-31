/* Seed sample data for development */
require("dotenv/config");
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const { Pool } = require("pg");
const bcrypt = require("bcryptjs");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const passwordHash = bcrypt.hashSync("secret123", 10);

  // Doctors
  const dr1 = await prisma.doctor.upsert({
    where: { email: "dr.akshat@hospital.com" },
    update: {
      name: "Dr. Akshat Maithani",
      passwordHash: bcrypt.hashSync("akshat123", 10),
      department: "General Medicine",
      available: true,
    },
    create: {
      name: "Dr. Akshat Maithani",
      email: "dr.akshat@hospital.com",
      passwordHash: bcrypt.hashSync("akshat123", 10),
      department: "General Medicine",
      available: true,
    },
  });

  const dr2 = await prisma.doctor.upsert({
    where: { email: "dr.abhay@hospital.com" },
    update: {
      name: "Dr. Abhay Manwal",
      passwordHash: bcrypt.hashSync("abhay123", 10),
      department: "Pediatrics",
      available: true,
    },
    create: {
      name: "Dr. Abhay Manwal",
      email: "dr.abhay@hospital.com",
      passwordHash: bcrypt.hashSync("abhay123", 10),
      department: "Pediatrics",
      available: true,
    },
  });

  const dr3 = await prisma.doctor.upsert({
  where: { email: "dr.priya@hospital.com" },
  update: {
    name: "Dr. Priya Sharma",
    passwordHash: bcrypt.hashSync("priya123", 10),
    department: "Cardiology",
    available: true,
  },
  create: {
    name: "Dr. Priya Sharma",
    email: "dr.priya@hospital.com",
    passwordHash: bcrypt.hashSync("priya123", 10),
    department: "Cardiology",
    available: true,
  },
});

const dr4 = await prisma.doctor.upsert({
  where: { email: "dr.ravi@hospital.com" },
  update: {
    name: "Dr. Ravi Patel",
    passwordHash: bcrypt.hashSync("ravi123", 10),
    department: "Orthopedics",
    available: true,
  },
  create: {
    name: "Dr. Ravi Patel",
    email: "dr.ravi@hospital.com",
    passwordHash: bcrypt.hashSync("ravi123", 10),
    department: "Orthopedics",
    available: true,
  },
});

const dr5 = await prisma.doctor.upsert({
  where: { email: "dr.neha@hospital.com" },
  update: {
    name: "Dr. Neha Verma",
    passwordHash: bcrypt.hashSync("neha123", 10),
    department: "Pediatrics",
    available: false,
  },
  create: {
    name: "Dr. Neha Verma",
    email: "dr.neha@hospital.com",
    passwordHash: bcrypt.hashSync("neha123", 10),
    department: "Pediatrics",
    available: false,
  },
});

const dr6 = await prisma.doctor.upsert({
  where: { email: "dr.arjun@hospital.com" },
  update: {
    name: "Dr. Arjun Mehta",
    passwordHash: bcrypt.hashSync("arjun123", 10),
    department: "Neurology",
    available: true,
  },
  create: {
    name: "Dr. Arjun Mehta",
    email: "dr.arjun@hospital.com",
    passwordHash: bcrypt.hashSync("arjun123", 10),
    department: "Neurology",
    available: true,
  },
});

const dr7 = await prisma.doctor.upsert({
  where: { email: "dr.sneha@hospital.com" },
  update: {
    name: "Dr. Sneha Reddy",
    passwordHash: bcrypt.hashSync("sneha123", 10),
    department: "Dermatology",
    available: true,
  },
  create: {
    name: "Dr. Sneha Reddy",
    email: "dr.sneha@hospital.com",
    passwordHash: bcrypt.hashSync("sneha123", 10),
    department: "Dermatology",
    available: true,
  },
});

  // Patients + Queue
//   const p1 = await prisma.patient.create({
//     data: {
//       name: "Alice Kumar",
//       age: 28,
//       gender: "female",
//       symptoms: "Fever and cough",
//       priorityLevel: "high",
//       humanId: "P-1001",
//     },
//   });
//   await prisma.queueEntry.create({
//     data: {
//       patientId: p1.id,
//       priorityLevel: "high",
//       status: "waiting",
//       doctorId: dr2.id,
//     },
//   });

//   const p2 = await prisma.patient.create({
//     data: {
//       name: "Sanjay Rao",
//       age: 52,
//       gender: "male",
//       symptoms: "Chest pain",
//       priorityLevel: "emergency",
//       humanId: "P-1002",
//     },
//   });
//   await prisma.queueEntry.create({
//     data: {
//       patientId: p2.id,
//       priorityLevel: "emergency",
//       status: "in_progress",
//       doctorId: dr1.id,
//     },
//   });

//   const p3 = await prisma.patient.create({
//     data: {
//       name: "Meera Das",
//       age: 35,
//       gender: "female",
//       symptoms: "Back pain",
//       priorityLevel: "normal",
//       humanId: "P-1003",
//     },
//   });
//   await prisma.queueEntry.create({
//     data: {
//       patientId: p3.id,
//       priorityLevel: "normal",
//       status: "waiting",
//       doctorId: dr2.id,
//     },
//   });

  console.log("Seed complete:", {
    doctors: [dr1.email, dr2.email, dr3.email, dr4.email, dr5.email, dr6.email, dr7.email]
  });
}

// Add some default wards for testing
async function seedWards() {
  const wards = [
    { name: "General", capacity: 10, occupied: 2 },
    { name: "Emergency", capacity: 4, occupied: 1 },
    { name: "Pediatrics", capacity: 8, occupied: 0 },
    { name: "Cardiology", capacity: 6, occupied: 0 },
  ];

  // Remove pre-existing duplicates from past non-idempotent seed runs.
  const existingWards = await prisma.ward.findMany({
    select: { id: true, name: true },
    orderBy: { createdAt: "asc" },
  });
  const seenNames = new Set();
  const duplicateIds = [];
  for (const ward of existingWards) {
    const key = (ward.name || "").trim().toLowerCase();
    if (seenNames.has(key)) {
      duplicateIds.push(ward.id);
      continue;
    }
    seenNames.add(key);
  }
  if (duplicateIds.length > 0) {
    await prisma.ward.deleteMany({
      where: { id: { in: duplicateIds } },
    });
  }

  for (const w of wards) {
    try {
      const existing = await prisma.ward.findFirst({
        where: {
          name: {
            equals: w.name,
            mode: "insensitive",
          },
        },
        select: { id: true },
      });

      if (existing) {
        await prisma.ward.update({
          where: { id: existing.id },
          data: { capacity: w.capacity, occupied: w.occupied, name: w.name },
        });
      } else {
        await prisma.ward.create({ data: w });
      }
    } catch (e) {
      // Common reason: Ward model/table doesn't exist yet.
      console.warn(`Skipping ward upsert for ${w.name}:`, (e && e.message) || e);
    }
  }
  console.log("Ward seed complete (idempotent)");
}

// Run main and ward seed in order
async function runAll() {
  await main();
  try {
    await seedWards();
  } catch (e) {
    // if the Ward model doesn't exist yet (migrations not applied), log and continue
    console.warn("Skipping ward seed (migrations may not be applied):", e.message || e);
  }
}

runAll()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });