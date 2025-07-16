/*
  Warnings:

  - You are about to drop the `Attachment` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the column `created_at` on the `AppUser` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `AppUser` table. All the data in the column will be lost.
  - You are about to drop the column `created_at` on the `AppUserRole` table. All the data in the column will be lost.
  - You are about to drop the column `created_at` on the `Role` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `Role` table. All the data in the column will be lost.
  - You are about to drop the column `created_at` on the `UserPhone` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `UserPhone` table. All the data in the column will be lost.

*/
-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "Attachment";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "attachments" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "fileName" TEXT NOT NULL,
    "fileType" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "userId" BIGINT NOT NULL,
    CONSTRAINT "attachments_userId_fkey" FOREIGN KEY ("userId") REFERENCES "AppUser" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_AppUser" (
    "id" BIGINT NOT NULL PRIMARY KEY,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "username" TEXT NOT NULL,
    "firstname" TEXT NOT NULL,
    "lastname" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "nonlocked" BOOLEAN NOT NULL,
    "enabled" BOOLEAN NOT NULL,
    "last_time_password_updated" DATETIME NOT NULL DEFAULT '1970-01-01 00:00:00 +00:00',
    "password_never_expires" BOOLEAN NOT NULL DEFAULT false,
    "cannot_change_password" BOOLEAN NOT NULL DEFAULT false
);
INSERT INTO "new_AppUser" ("cannot_change_password", "email", "enabled", "firstname", "id", "is_deleted", "last_time_password_updated", "lastname", "nonlocked", "password", "password_never_expires", "username") SELECT "cannot_change_password", "email", "enabled", "firstname", "id", "is_deleted", "last_time_password_updated", "lastname", "nonlocked", "password", "password_never_expires", "username" FROM "AppUser";
DROP TABLE "AppUser";
ALTER TABLE "new_AppUser" RENAME TO "AppUser";
CREATE UNIQUE INDEX "AppUser_username_key" ON "AppUser"("username");
CREATE TABLE "new_AppUserRole" (
    "appuser_id" BIGINT NOT NULL,
    "role_id" BIGINT NOT NULL,

    PRIMARY KEY ("appuser_id", "role_id"),
    CONSTRAINT "AppUserRole_appuser_id_fkey" FOREIGN KEY ("appuser_id") REFERENCES "AppUser" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "AppUserRole_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "Role" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_AppUserRole" ("appuser_id", "role_id") SELECT "appuser_id", "role_id" FROM "AppUserRole";
DROP TABLE "AppUserRole";
ALTER TABLE "new_AppUserRole" RENAME TO "AppUserRole";
CREATE TABLE "new_Role" (
    "id" BIGINT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "is_disabled" BOOLEAN NOT NULL DEFAULT false
);
INSERT INTO "new_Role" ("description", "id", "is_disabled", "name") SELECT "description", "id", "is_disabled", "name" FROM "Role";
DROP TABLE "Role";
ALTER TABLE "new_Role" RENAME TO "Role";
CREATE UNIQUE INDEX "Role_name_key" ON "Role"("name");
CREATE TABLE "new_UserPhone" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" BIGINT NOT NULL,
    "phone_country_id" INTEGER NOT NULL,
    "phone" TEXT NOT NULL,
    "order_index" INTEGER NOT NULL,
    CONSTRAINT "UserPhone_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "AppUser" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_UserPhone" ("id", "order_index", "phone", "phone_country_id", "user_id") SELECT "id", "order_index", "phone", "phone_country_id", "user_id" FROM "UserPhone";
DROP TABLE "UserPhone";
ALTER TABLE "new_UserPhone" RENAME TO "UserPhone";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
