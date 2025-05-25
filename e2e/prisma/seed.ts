import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  // Upsert user (create if not exists, update if exists)
  const user = await prisma.appUser.upsert({
    where: { username: 'testuser' },
    update: {}, // update fields if you want
    create: {
      username: 'testuser',
      firstname: 'Test',
      lastname: 'User',
      password: 'password123',
      email: 'test@example.com',
      nonlocked: true,
      enabled: true,
    },
  });

  // Upsert role
  const role = await prisma.role.upsert({
    where: { name: 'admin' },
    update: {},
    create: {
      name: 'admin',
      description: 'Administrator role',
    },
  });

  // Upsert AppUserRole (composite key)
  await prisma.appUserRole.upsert({
    where: {
      appuser_id_role_id: {
        appuser_id: user.id,
        role_id: role.id,
      },
    },
    update: {},
    create: {
      appuser_id: user.id,
      role_id: role.id,
    },
  });

  // Upsert phone number for user (just one example)
  await prisma.userPhone.upsert({
    where: {
      id: 1, // Use a fixed id for idempotency, or adjust logic if you want multiple phones per user
    },
    update: {
      phone: '08012345678',
    },
    create: {
      user_id: user.id,
      phone_country_id: 234,
      phone: '08012345678',
      order_index: 1,
    },
  });

  // Create an attachment (if you want unique filename, use upsert or randomize)
  await prisma.attachment.create({
    data: {
      filename: 'testfile.pdf',
      path: '/uploads/testfile.pdf',
      userId: user.id,
    },
  });

  console.log('Test data inserted!');
}

main()
  .catch((e) => {
    throw e;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });