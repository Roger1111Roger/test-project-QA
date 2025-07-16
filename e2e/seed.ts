import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const main = async (): Promise<void> => {
  // eslint-disable-next-line no-console
  console.log("🌱 Starting database seed...");

  // Create users
  const users = await Promise.all([
    prisma.appUser.upsert({
      create: {
        email: "test@example.com",
        enabled: true,
        firstname: "Test",
        lastname: "User",
        nonlocked: true,
        password: "password123",
        username: "testuser",
      },
      update: {},
      where: { username: "testuser" },
    }),
    prisma.appUser.upsert({
      create: {
        email: "admin@example.com",
        enabled: true,
        firstname: "Admin",
        lastname: "User",
        nonlocked: true,
        password: "admin123",
        username: "admin",
      },
      update: {},
      where: { username: "admin" },
    }),
    prisma.appUser.upsert({
      create: {
        email: "john.doe@example.com",
        enabled: true,
        firstname: "John",
        lastname: "Doe",
        nonlocked: true,
        password: "john123",
        username: "john.doe",
      },
      update: {},
      where: { username: "john.doe" },
    }),
  ]);

  // Create roles
  const roles = await Promise.all([
    prisma.role.upsert({
      create: {
        description: "Administrator role with full access",
        name: "admin",
      },
      update: {},
      where: { name: "admin" },
    }),
    prisma.role.upsert({
      create: {
        description: "Regular user role",
        name: "user",
      },
      update: {},
      where: { name: "user" },
    }),
    prisma.role.upsert({
      create: {
        description: "Moderator role with limited admin access",
        name: "moderator",
      },
      update: {},
      where: { name: "moderator" },
    }),
  ]);

  // Assign roles to users
  await Promise.all([
    prisma.appUserRole.upsert({
      create: {
        appuser_id: users[1].id, // admin
        role_id: roles[0].id,
      },
      update: {},
      where: {
        appuser_id_role_id: {
          appuser_id: users[1].id,
          role_id: roles[0].id,
        },
      },
    }),
    prisma.appUserRole.upsert({
      create: {
        appuser_id: users[0].id, // testuser
        role_id: roles[1].id,
      },
      update: {},
      where: {
        appuser_id_role_id: {
          appuser_id: users[0].id,
          role_id: roles[1].id,
        },
      },
    }),
    prisma.appUserRole.upsert({
      create: {
        appuser_id: users[2].id, // john.doe
        role_id: roles[2].id,
      },
      update: {},
      where: {
        appuser_id_role_id: {
          appuser_id: users[2].id,
          role_id: roles[2].id,
        },
      },
    }),
  ]);

  // Create phone numbers
  await prisma.userPhone.createMany({
    data: [
      {
        is_primary: true,
        is_verified: true,
        order_index: 1,
        phone: "08012345678",
        phone_country_id: 234,
        user_id: users[0].id,
      },
      {
        is_primary: true,
        is_verified: true,
        order_index: 1,
        phone: "08087654321",
        phone_country_id: 234,
        user_id: users[1].id,
      },
      {
        is_primary: true,
        is_verified: false,
        order_index: 1,
        phone: "08011223344",
        phone_country_id: 234,
        user_id: users[2].id,
      },
      {
        is_primary: false,
        is_verified: false,
        order_index: 2,
        phone: "08055443322",
        phone_country_id: 234,
        user_id: users[0].id,
      },
    ],
    skipDuplicates: true,
  });

  // Create attachments
  await prisma.attachment.createMany({
    data: [
      {
        file_size: 204800,
        filename: "testfile.pdf",
        mime_type: "application/pdf",
        original_name: "Test File.pdf",
        path: "/uploads/testfile.pdf",
        userId: users[0].id,
      },
      {
        file_size: 102400,
        filename: "admin_document.docx",
        mime_type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        original_name: "Admin Doc.docx",
        path: "/uploads/admin_document.docx",
        userId: users[1].id,
      },
      {
        file_size: 51200,
        filename: "profile_picture.jpg",
        mime_type: "image/jpeg",
        original_name: "John Profile.jpg",
        path: "/uploads/profile_picture.jpg",
        userId: users[2].id,
      },
      {
        file_size: 150000,
        filename: "report.xlsx",
        mime_type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        original_name: "Report.xlsx",
        path: "/uploads/report.xlsx",
        userId: users[1].id,
      },
      {
        file_size: 1024000,
        filename: "backup.zip",
        mime_type: "application/zip",
        original_name: "Backup.zip",
        path: "/uploads/backup.zip",
        userId: users[0].id,
      },
    ],
    skipDuplicates: true,
  });

  // eslint-disable-next-line no-console
  console.log("✅ Test data inserted successfully!\n");
};

/**
 * Executes the seed script with proper error handling and database disconnection.
 */
/**
 * Executes the seed script with proper error handling and database disconnection.
 */
const runSeed = async (): Promise<void> => {
  try {
    await main();
  } catch (e: unknown) {
    // eslint-disable-next-line no-console
    console.error("❌ Error during seeding:", e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
};

// Execute the function
void runSeed();
