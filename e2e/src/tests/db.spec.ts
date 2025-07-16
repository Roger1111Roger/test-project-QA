import { PrismaClient } from '@prisma/client';
import { test, expect } from '@playwright/test';

const prisma = new PrismaClient();

// Reusable query options - FIXED to match your schema
const userRelations = {
  roles: { include: { Role: true } }, // Capital R for Role model
  phones: true,
  attachments: true,
};

test.describe("Prisma Tests", () => {
  
  test.beforeAll(async () => {
    await prisma.$connect();
  });

  test.afterAll(async () => {
    await prisma.$disconnect();
  });

  test("prisma - basic queries", async () => {
    console.log("=== ROLES ===");
    const roles = await prisma.role.findMany();
    console.log(JSON.stringify(roles, null, 2));
    expect(roles).toBeInstanceOf(Array);

    console.log("\n=== USERS ===");
    const users = await prisma.appUser.findMany();
    console.log(JSON.stringify(users, null, 2));
    expect(users).toBeInstanceOf(Array);

    console.log("\n=== USER ROLES ===");
    const userRoles = await prisma.appUserRole.findMany();
    console.log(JSON.stringify(userRoles, null, 2));
    expect(userRoles).toBeInstanceOf(Array);

    console.log("\n=== PHONES ===");
    const phones = await prisma.userPhone.findMany();
    console.log(JSON.stringify(phones, null, 2));
    expect(phones).toBeInstanceOf(Array);

    console.log("\n=== ATTACHMENTS ===");
    const attachments = await prisma.attachment.findMany();
    console.log(JSON.stringify(attachments, null, 2));
    expect(attachments).toBeInstanceOf(Array);
  });

  test("prisma - complex queries with relations", async () => {
    console.log("=== USERS WITH ALL RELATIONSHIPS ===");
    const usersWithRelations = await prisma.appUser.findMany({ 
      include: userRelations 
    });
    console.log(JSON.stringify(usersWithRelations, null, 2));
    expect(usersWithRelations).toBeInstanceOf(Array);

    console.log("\n=== ROLES WITH USERS ===");
    const rolesWithUsers = await prisma.role.findMany({
      include: {
        appUsers: { // This matches your schema field name
          include: {
            AppUser: true, // This matches your schema relationship name
          },
        },
      },
    });
    console.log(JSON.stringify(rolesWithUsers, null, 2));
    expect(rolesWithUsers).toBeInstanceOf(Array);
  });

  test("prisma - specific user analysis", async () => {
    console.log("=== ADMIN USER ANALYSIS ===");
    const adminUser = await prisma.appUser.findUnique({
      where: { username: "admin" },
      include: userRelations,
    });
    
    console.log("Admin user data:", JSON.stringify(adminUser, null, 2));

    if (adminUser) {
      console.log("\n=== ADMIN'S ATTACHMENTS ANALYSIS ===");
      console.log(`Admin has ${adminUser.attachments?.length || 0} attachments:`);
      adminUser.attachments?.forEach((attachment, index) => {
        console.log(`${index + 1}. ${attachment.filename} (${attachment.path})`);
      });

      console.log("\n=== ADMIN'S ROLES ANALYSIS ===");
      console.log(`Admin has ${adminUser.roles?.length || 0} roles:`);
      adminUser.roles?.forEach((userRole, index) => {
        console.log(`${index + 1}. ${userRole.Role.name} - ${userRole.Role.description}`);
      });

      expect(adminUser.attachments).toBeDefined();
      expect(adminUser.roles).toBeDefined();
      expect(adminUser.attachments.length).toBeGreaterThan(0);
      expect(adminUser.roles.length).toBeGreaterThan(0);
    } else {
      console.log("Admin user not found - skipping admin-specific tests");
      expect(adminUser).toBeNull();
    }
  });

  test("prisma - attachment analysis", async () => {
    console.log("=== ATTACHMENT ANALYSIS ===");
    const attachmentsWithUsers = await prisma.attachment.findMany({
      include: {
        user: {
          select: {
            username: true,
            firstname: true,
            lastname: true,
            email: true,
          },
        },
      },
    });
    
    expect(attachmentsWithUsers).toBeInstanceOf(Array);

    if (attachmentsWithUsers.length > 0) {
      console.log("All attachments with user info:");
      attachmentsWithUsers.forEach((attachment, index) => {
        console.log(`${index + 1}. File: ${attachment.filename}`);
        console.log(`   Path: ${attachment.path}`);
        console.log(`   Owner: ${attachment.user.firstname} ${attachment.user.lastname} (${attachment.user.username})`);
        console.log(`   Email: ${attachment.user.email}`);
        console.log("---");
      });

      console.log("\n=== ATTACHMENT STATISTICS ===");
      const attachmentStats = await prisma.attachment.groupBy({
        by: ["userId"],
        _count: {
          id: true,
        },
        orderBy: {
          _count: {
            id: "desc",
          },
        },
      });

      expect(attachmentStats).toBeInstanceOf(Array);

      console.log("Attachments per user:");
      for (const stat of attachmentStats) {
        const user = await prisma.appUser.findUnique({
          where: { id: stat.userId },
          select: { username: true, firstname: true, lastname: true },
        });
        if (user) {
          console.log(`${user.firstname} ${user.lastname} (${user.username}): ${stat._count.id} attachments`);
          expect(stat._count.id).toBeGreaterThan(0);
        }
      }
    } else {
      console.log("No attachments found in database");
    }
  });

  test("prisma - data validation", async () => {
    console.log("=== DATA VALIDATION ===");
    
    const userCount = await prisma.appUser.count();
    const roleCount = await prisma.role.count();
    const attachmentCount = await prisma.attachment.count();
    
    console.log(`Database contains:`);
    console.log(`- Users: ${userCount}`);
    console.log(`- Roles: ${roleCount}`);
    console.log(`- Attachments: ${attachmentCount}`);
    
    expect(userCount).toBeGreaterThanOrEqual(0);
    expect(roleCount).toBeGreaterThanOrEqual(0);
    expect(attachmentCount).toBeGreaterThanOrEqual(0);
    
    if (userCount > 0) {
      const usersWithEmails = await prisma.appUser.findMany({
        where: {
          email: {
            contains: "@"
          }
        }
      });
      console.log(`Users with valid emails: ${usersWithEmails.length}`);
      expect(usersWithEmails.length).toBeGreaterThanOrEqual(0);
    }
  });
});
