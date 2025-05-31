import { PrismaClient } from "../generated/prisma";
const prisma = new PrismaClient();

async function main() {
  // Create a role
  const adminRole = await prisma.role.upsert({
    where: { name: "admin" },
    update: {},
    create: {
      id: 1000,
      name: "admin",
      description: "Administrator role with full access",
    },
  });

  //   Create a user with the admin role
  const alice = await prisma.appuser.upsert({
    where: { username: "alice" },
    update: {},
    create: {
      id: 1,
      username: "alice",
      firstname: "Alice",
      lastname: "Doe",
      password: "strong-password",
      email: "alice@example.com",
      nonlocked: true,
      enabled: true,
      last_time_password_updated: new Date(),
      appuser_role: {
        create: [
          {
            role_id: adminRole.id,
          },
        ],
      },
      userphone: {
        create: [
          {
            phone: "1234567890",
            phone_country_id: 254,
            order_index: 1,
          },
        ],
      },
    },
  });
}
main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
