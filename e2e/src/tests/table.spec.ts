import { faker } from "@faker-js/faker";
import { expect, test } from "@playwright/test";

import prisma from "../../prisma";

test.describe("Database Table Operations with Faker", () => {
  test.beforeEach(async () => {
    // Clean up test data before each test
    await prisma.attachment.deleteMany({});
    await prisma.userPhone.deleteMany({});
    await prisma.appUserRole.deleteMany({});
    await prisma.appUser.deleteMany({});
    await prisma.role.deleteMany({});
  });

  test("Add a record to the table and verify it is saved correctly", async () => {
    const userData = {
      email: faker.internet.email(),
      enabled: faker.datatype.boolean(),
      firstname: faker.person.firstName(),
      lastname: faker.person.lastName(),
      nonlocked: faker.datatype.boolean(),
      password: faker.internet.password(),
      username: faker.internet.userName(),
    };

    await test.step("Create user with faker data", async () => {
      const user = await prisma.appUser.create({
        data: userData,
      });

      // Verify the user was created with correct data
      expect(user.id).toBeDefined();
      expect(user.username).toBe(userData.username);
      expect(user.email).toBe(userData.email);
      expect(user.firstname).toBe(userData.firstname);
      expect(user.lastname).toBe(userData.lastname);
    });

    await test.step("Verify record exists in database", async () => {
      const foundUser = await prisma.appUser.findUnique({
        where: { username: userData.username },
      });

      expect(foundUser).not.toBeNull();
      expect(foundUser?.email).toBe(userData.email);
    });
  });

  test("Delete a record and verify it has disappeared", async () => {
    const userData = {
      email: faker.internet.email(),
      enabled: true,
      firstname: faker.person.firstName(),
      lastname: faker.person.lastName(),
      nonlocked: true,
      password: faker.internet.password(),
      username: faker.internet.userName(),
    };

    let userId: number;

    await test.step("Create user first", async () => {
      const user = await prisma.appUser.create({
        data: userData,
      });
      userId = user.id;

      // Verify user exists
      const foundUser = await prisma.appUser.findUnique({
        where: { id: userId },
      });
      expect(foundUser).not.toBeNull();
    });

    await test.step("Delete the user", async () => {
      await prisma.appUser.delete({
        where: { id: userId },
      });
    });

    await test.step("Verify user no longer exists", async () => {
      const deletedUser = await prisma.appUser.findUnique({
        where: { id: userId },
      });
      expect(deletedUser).toBeNull();
    });
  });

  test("Create complete user profile with all related data", async () => {
    const userData = {
      email: faker.internet.email(),
      enabled: true,
      firstname: faker.person.firstName(),
      lastname: faker.person.lastName(),
      nonlocked: true,
      password: faker.internet.password(),
      username: faker.internet.userName(),
    };

    const roleData = {
      description: faker.person.jobDescriptor(),
      is_disabled: false,
      name: faker.person.jobType(),
    };

    const phoneData = {
      order_index: 1,
      phone: faker.phone.number(),
      phone_country_id: faker.number.int({ max: 999, min: 1 }),
    };

    const attachmentData = {
      filename: faker.system.fileName(),
      path: faker.system.filePath(),
    };

    let userId: number;
    let roleId: number;

    await test.step("Create user", async () => {
      const user = await prisma.appUser.create({
        data: userData,
      });
      userId = user.id;
      expect(user.username).toBe(userData.username);
    });

    await test.step("Create role", async () => {
      const role = await prisma.role.create({
        data: roleData,
      });
      roleId = role.id;
      expect(role.name).toBe(roleData.name);
    });

    await test.step("Create user-role relationship", async () => {
      const userRole = await prisma.appUserRole.create({
        data: {
          appuser_id: userId,
          role_id: roleId,
        },
      });
      expect(userRole.appuser_id).toBe(userId);
      expect(userRole.role_id).toBe(roleId);
    });

    await test.step("Create phone number", async () => {
      const phone = await prisma.userPhone.create({
        data: {
          user_id: userId,
          ...phoneData,
        },
      });
      expect(phone.phone).toBe(phoneData.phone);
      expect(phone.user_id).toBe(userId);
    });

    await test.step("Create attachment", async () => {
      const attachment = await prisma.attachment.create({
        data: {
          userId: userId,
          ...attachmentData,
        },
      });
      expect(attachment.filename).toBe(attachmentData.filename);
      expect(attachment.userId).toBe(userId);
    });

    await test.step("Verify all relationships exist", async () => {
      const userWithRelations = await prisma.appUser.findUnique({
        include: {
          attachments: true,
          phones: true,
          roles: {
            include: {
              Role: true,
            },
          },
        },
        where: { id: userId },
      });

      expect(userWithRelations).not.toBeNull();
      expect(userWithRelations?.roles.length).toBe(1);
      expect(userWithRelations?.roles[0]?.Role?.name).toBe(roleData.name);
      expect(userWithRelations?.phones.length).toBe(1);
      expect(userWithRelations?.phones[0]?.phone).toBe(phoneData.phone);
      expect(userWithRelations?.attachments.length).toBe(1);
      expect(userWithRelations?.attachments[0]?.filename).toBe(attachmentData.filename);
    });
  });

  test("Bulk create users and verify all are saved", async () => {
    const usersData = Array.from({ length: 5 }, () => ({
      email: faker.internet.email(),
      enabled: faker.datatype.boolean(),
      firstname: faker.person.firstName(),
      lastname: faker.person.lastName(),
      nonlocked: faker.datatype.boolean(),
      password: faker.internet.password(),
      username: faker.internet.userName(),
    }));

    let createdUsers: { user: any; userData: any }[] = [];

    await test.step("Create multiple users", async () => {
      // Track both user data and created user
      createdUsers = await Promise.all(
        usersData.map(async (userData) => {
          const user = await prisma.appUser.create({ data: userData });
          return { user, userData }; // Return both created user and original data
        }),
      );

      expect(createdUsers).toHaveLength(5);
      createdUsers.forEach(({ user, userData }) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        expect(user.username).toBe(userData.username);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        expect(user.email).toBe(userData.email);
      });
    });

    await test.step("Verify all users exist in database", async () => {
      const allUsers = await prisma.appUser.findMany();
      expect(allUsers).toHaveLength(5);

      // Verify each user exists
      for (const { userData } of createdUsers) {
        const foundUser = await prisma.appUser.findUnique({
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
          where: { username: userData.username },
        });
        expect(foundUser).not.toBeNull();
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        expect(foundUser?.email).toBe(userData.email);
      }
    });
  });

  test("Update user record and verify changes persist", async () => {
    const originalData = {
      email: faker.internet.email(),
      enabled: true,
      firstname: faker.person.firstName(),
      lastname: faker.person.lastName(),
      nonlocked: true,
      password: faker.internet.password(),
      username: faker.internet.userName(),
    };

    const updatedData = {
      email: faker.internet.email(),
      firstname: faker.person.firstName(),
      lastname: faker.person.lastName(),
    };

    let userId: number;

    await test.step("Create user", async () => {
      const user = await prisma.appUser.create({
        data: originalData,
      });
      userId = user.id;
    });

    await test.step("Update user data", async () => {
      const updatedUser = await prisma.appUser.update({
        data: updatedData,
        where: { id: userId },
      });

      expect(updatedUser.firstname).toBe(updatedData.firstname);
      expect(updatedUser.lastname).toBe(updatedData.lastname);
      expect(updatedUser.email).toBe(updatedData.email);
      expect(updatedUser.username).toBe(originalData.username); // Should remain unchanged
    });

    await test.step("Verify changes persist in database", async () => {
      const foundUser = await prisma.appUser.findUnique({
        where: { id: userId },
      });

      expect(foundUser?.firstname).toBe(updatedData.firstname);
      expect(foundUser?.lastname).toBe(updatedData.lastname);
      expect(foundUser?.email).toBe(updatedData.email);
    });
  });

  test.afterAll(async () => {
    await prisma.$disconnect();
  });
});
