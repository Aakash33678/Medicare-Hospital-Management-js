const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const email = process.env.RECEPTIONIST_EMAIL || 'reception@hm.com';
  const password = process.env.RECEPTIONIST_PASSWORD || 'recp@123';
  const name = process.env.RECEPTIONIST_NAME || 'Reception Admin';

  const passwordHash = await bcrypt.hash(password, 10);

  const existing = await prisma.receptionist.findUnique({ where: { email } });
  if (existing) {
    console.log('Receptionist already exists:', existing.email);
    console.log('If you want to recreate, delete the existing record first.');
    await prisma.$disconnect();
    return;
  }

  const r = await prisma.receptionist.create({
    data: {
      name,
      email,
      passwordHash,
    },
  });
  console.log('Created receptionist:', { id: r.id, email: r.email });
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
