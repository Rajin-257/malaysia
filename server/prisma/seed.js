const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const prisma = new PrismaClient();

async function main() {
  const username = process.env.SUPER_ADMIN_USERNAME || 'superadmin';
  const password = process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin@123';
  const email = process.env.SUPER_ADMIN_EMAIL || 'admin@medicalreports.local';
  const name = process.env.SUPER_ADMIN_NAME || 'Super Admin';

  const passwordHash = await bcrypt.hash(password, 12);

  const existing = await prisma.user.findFirst({
    where: { OR: [{ username }, { email }], role: 'SUPER_ADMIN' },
  });

  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: { passwordHash, name, status: 'ACTIVE' },
    });
    console.log('Super admin updated:', username);
  } else {
    await prisma.user.create({
      data: {
        name,
        username,
        email,
        passwordHash,
        role: 'SUPER_ADMIN',
        status: 'ACTIVE',
      },
    });
    console.log('Super admin created:', username);
  }

  await prisma.appSetting.upsert({
    where: { key: 'max_upload_mb' },
    update: { value: process.env.MAX_UPLOAD_MB || '10' },
    create: { key: 'max_upload_mb', value: process.env.MAX_UPLOAD_MB || '10' },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
