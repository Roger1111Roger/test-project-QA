// tests/raw-sqlite.spec.ts
import { expect } from '@playwright/test';
import { test } from '@playwright/test';
import { Database, open } from "sqlite";
import sqlite3 from "sqlite3";
import { initDatabaseForTesting } from '../../db/initDatabase';

type SQLiteDatabase = Database;

test.describe('Raw SQLite Database Operations', () => {
  let db: SQLiteDatabase;

  test.beforeEach(async () => {
    // Initialize database for each test
    db = await initDatabaseForTesting();
  });

  test.afterEach(async () => {
    // Clean up test data and close connection
    try {
      await db.exec("DELETE FROM appuser_role WHERE 1=1");
      await db.exec("DELETE FROM UserPhone WHERE 1=1");
      await db.exec("DELETE FROM appuser WHERE email LIKE '%test%'");
      await db.exec("DELETE FROM role WHERE name LIKE '%test%'");
    } catch (error) {
      console.error("Error cleaning up test data:", error);
    } finally {
      await db.close();
    }
  });

  test.describe('User Management - Raw SQLite', () => {
    test('should add a user record and verify it is saved correctly', async () => {
      // Arrange
      const userData = {
        username: 'testuser123',
        firstname: 'John',
        lastname: 'Doe',
        password: 'hashedpassword123',
        email: 'john.doe.test@example.com',
        nonlocked: 1,
        enabled: 1
      };

      // Act - Add a record to the table
      const insertResult = await db.run(`
        INSERT INTO appuser (username, firstname, lastname, password, email, nonlocked, enabled)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [
        userData.username,
        userData.firstname,
        userData.lastname,
        userData.password,
        userData.email,
        userData.nonlocked,
        userData.enabled
      ]);

      // Assert - Check that the data is saved correctly
      expect(insertResult.lastID).toBeDefined();
      expect(insertResult.changes).toBe(1);

      // Verify record exists in database
      const foundUser = await db.get(`
        SELECT * FROM appuser WHERE id = ?
      `, [insertResult.lastID]);

      expect(foundUser).toBeDefined();
      expect(foundUser.username).toBe(userData.username);
      expect(foundUser.firstname).toBe(userData.firstname);
      expect(foundUser.lastname).toBe(userData.lastname);
      expect(foundUser.email).toBe(userData.email);
      expect(foundUser.nonlocked).toBe(userData.nonlocked);
      expect(foundUser.enabled).toBe(userData.enabled);
      expect(foundUser.is_deleted).toBe(0); // Default value
    });

    test('should delete a user record and verify it has disappeared', async () => {
      // Arrange - Create a test user first
      const insertResult = await db.run(`
        INSERT INTO appuser (username, firstname, lastname, password, email, nonlocked, enabled)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, ['userToDelete', 'Delete', 'Me', 'password123', 'delete.me.test@example.com', 1, 1]);

      const userId = insertResult.lastID;

      // Verify user exists before deletion
      const userBeforeDelete = await db.get(`
        SELECT * FROM appuser WHERE id = ?
      `, [userId]);
      expect(userBeforeDelete).toBeDefined();

      // Act - Delete the entry
      const deleteResult = await db.run(`
        DELETE FROM appuser WHERE id = ?
      `, [userId]);

      // Assert - Check that it has disappeared
      expect(deleteResult.changes).toBe(1);

      const userAfterDelete = await db.get(`
        SELECT * FROM appuser WHERE id = ?
      `, [userId]);
      expect(userAfterDelete).toBeUndefined();
    });

    test('should update a user record and verify changes', async () => {
      // Arrange
      const insertResult = await db.run(`
        INSERT INTO appuser (username, firstname, lastname, password, email, nonlocked, enabled)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, ['updateUser', 'Original', 'Name', 'password123', 'update.test@example.com', 1, 1]);

      const userId = insertResult.lastID;

      // Act - Update the user
      const updateResult = await db.run(`
        UPDATE appuser 
        SET firstname = ?, lastname = ?
        WHERE id = ?
      `, ['Updated', 'NewName', userId]);

      // Assert
      expect(updateResult.changes).toBe(1);

      const updatedUser = await db.get(`
        SELECT * FROM appuser WHERE id = ?
      `, [userId]);

      expect(updatedUser.firstname).toBe('Updated');
      expect(updatedUser.lastname).toBe('NewName');
      expect(updatedUser.username).toBe('updateUser'); // Unchanged field
    });
  });

  test.describe('Role Management - Raw SQLite', () => {
    test('should add a role record and verify it is saved correctly', async () => {
      // Arrange
      const roleData = {
        name: 'admin_test_role',
        description: 'Administrator role for testing',
        is_disabled: 0
      };

      // Act - Add a record to the table
      const insertResult = await db.run(`
        INSERT INTO role (name, description, is_disabled)
        VALUES (?, ?, ?)
      `, [roleData.name, roleData.description, roleData.is_disabled]);

      // Assert - Check that the data is saved correctly
      expect(insertResult.lastID).toBeDefined();
      expect(insertResult.changes).toBe(1);

      // Verify record exists in database
      const foundRole = await db.get(`
        SELECT * FROM role WHERE id = ?
      `, [insertResult.lastID]);

      expect(foundRole).toBeDefined();
      expect(foundRole.name).toBe(roleData.name);
      expect(foundRole.description).toBe(roleData.description);
      expect(foundRole.is_disabled).toBe(roleData.is_disabled);
    });

    test('should delete a role record and verify it has disappeared', async () => {
      // Arrange - Create a test role first
      const insertResult = await db.run(`
        INSERT INTO role (name, description, is_disabled)
        VALUES (?, ?, ?)
      `, ['roleToDelete_test', 'Role to be deleted in test', 0]);

      const roleId = insertResult.lastID;

      // Verify role exists before deletion
      const roleBeforeDelete = await db.get(`
        SELECT * FROM role WHERE id = ?
      `, [roleId]);
      expect(roleBeforeDelete).toBeDefined();

      // Act - Delete the entry
      const deleteResult = await db.run(`
        DELETE FROM role WHERE id = ?
      `, [roleId]);

      // Assert - Check that it has disappeared
      expect(deleteResult.changes).toBe(1);

      const roleAfterDelete = await db.get(`
        SELECT * FROM role WHERE id = ?
      `, [roleId]);
      expect(roleAfterDelete).toBeUndefined();
    });
  });

  test.describe('Data Validation - Raw SQLite', () => {
    test('should handle unique constraint violations', async () => {
      // Arrange - Create first user
      await db.run(`
        INSERT INTO appuser (username, firstname, lastname, password, email, nonlocked, enabled)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, ['uniqueUser', 'Unique', 'User', 'password123', 'unique.test@example.com', 1, 1]);

      // Act & Assert - Try to create another user with same username
      await expect(async () => {
        await db.run(`
          INSERT INTO appuser (username, firstname, lastname, password, email, nonlocked, enabled)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `, ['uniqueUser', 'Another', 'User', 'password456', 'another.test@example.com', 1, 1]);
      }).rejects.toThrow();
    });
  });
});