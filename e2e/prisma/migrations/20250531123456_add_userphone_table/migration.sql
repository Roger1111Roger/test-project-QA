-- CreateTable
CREATE TABLE "userphone" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" BIGINT NOT NULL,
    "phone_country_id" INTEGER NOT NULL,
    "phone" TEXT NOT NULL,
    "order_index" INTEGER NOT NULL,
    CONSTRAINT "userphone_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "appuser" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
