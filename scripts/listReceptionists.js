const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const list = await prisma.receptionist.findMany({ select: { id: true, email: true, name: true, createdAt: true } });
  if (list.length === 0) {
    console.log('No receptionists found.');
  } else {
    console.log('Receptionists:');
    list.forEach(r => console.log(`- ${r.email} (${r.name}) - id: ${r.id}`));
  }
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
