/*
  Warnings:

  - You are about to alter the column `timestamp` on the `Deposit` table. The data in that column could be lost. The data in that column will be cast from `Int` to `BigInt`.
  - You are about to alter the column `timestamp` on the `Draw` table. The data in that column could be lost. The data in that column will be cast from `Int` to `BigInt`.
  - You are about to alter the column `lastUpdateTime` on the `IndexerState` table. The data in that column could be lost. The data in that column will be cast from `Int` to `BigInt`.
  - You are about to alter the column `timestamp` on the `WithdrawalClaim` table. The data in that column could be lost. The data in that column will be cast from `Int` to `BigInt`.
  - You are about to alter the column `availableAt` on the `WithdrawalRequest` table. The data in that column could be lost. The data in that column will be cast from `Int` to `BigInt`.
  - You are about to alter the column `timestamp` on the `WithdrawalRequest` table. The data in that column could be lost. The data in that column will be cast from `Int` to `BigInt`.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Deposit" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user" TEXT NOT NULL,
    "amount" TEXT NOT NULL,
    "totalTickets" TEXT NOT NULL,
    "txHash" TEXT NOT NULL,
    "timestamp" BIGINT NOT NULL,
    "blockHeight" INTEGER NOT NULL
);
INSERT INTO "new_Deposit" ("amount", "blockHeight", "id", "timestamp", "totalTickets", "txHash", "user") SELECT "amount", "blockHeight", "id", "timestamp", "totalTickets", "txHash", "user" FROM "Deposit";
DROP TABLE "Deposit";
ALTER TABLE "new_Deposit" RENAME TO "Deposit";
CREATE UNIQUE INDEX "Deposit_txHash_key" ON "Deposit"("txHash");
CREATE INDEX "Deposit_user_idx" ON "Deposit"("user");
CREATE INDEX "Deposit_timestamp_idx" ON "Deposit"("timestamp");
CREATE TABLE "new_Draw" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "round" INTEGER NOT NULL,
    "winner" TEXT NOT NULL,
    "prize" TEXT NOT NULL,
    "timestamp" BIGINT NOT NULL,
    "blockHeight" INTEGER NOT NULL
);
INSERT INTO "new_Draw" ("blockHeight", "id", "prize", "round", "timestamp", "winner") SELECT "blockHeight", "id", "prize", "round", "timestamp", "winner" FROM "Draw";
DROP TABLE "Draw";
ALTER TABLE "new_Draw" RENAME TO "Draw";
CREATE INDEX "Draw_round_idx" ON "Draw"("round");
CREATE INDEX "Draw_timestamp_idx" ON "Draw"("timestamp");
CREATE TABLE "new_IndexerState" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "lastProcessedBlock" INTEGER NOT NULL,
    "lastUpdateTime" BIGINT NOT NULL
);
INSERT INTO "new_IndexerState" ("id", "lastProcessedBlock", "lastUpdateTime") SELECT "id", "lastProcessedBlock", "lastUpdateTime" FROM "IndexerState";
DROP TABLE "IndexerState";
ALTER TABLE "new_IndexerState" RENAME TO "IndexerState";
CREATE TABLE "new_WithdrawalClaim" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user" TEXT NOT NULL,
    "amount" TEXT NOT NULL,
    "txHash" TEXT NOT NULL,
    "timestamp" BIGINT NOT NULL,
    "blockHeight" INTEGER NOT NULL
);
INSERT INTO "new_WithdrawalClaim" ("amount", "blockHeight", "id", "timestamp", "txHash", "user") SELECT "amount", "blockHeight", "id", "timestamp", "txHash", "user" FROM "WithdrawalClaim";
DROP TABLE "WithdrawalClaim";
ALTER TABLE "new_WithdrawalClaim" RENAME TO "WithdrawalClaim";
CREATE UNIQUE INDEX "WithdrawalClaim_txHash_key" ON "WithdrawalClaim"("txHash");
CREATE INDEX "WithdrawalClaim_user_idx" ON "WithdrawalClaim"("user");
CREATE INDEX "WithdrawalClaim_timestamp_idx" ON "WithdrawalClaim"("timestamp");
CREATE TABLE "new_WithdrawalRequest" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user" TEXT NOT NULL,
    "amount" TEXT NOT NULL,
    "availableAt" BIGINT NOT NULL,
    "txHash" TEXT NOT NULL,
    "timestamp" BIGINT NOT NULL,
    "blockHeight" INTEGER NOT NULL
);
INSERT INTO "new_WithdrawalRequest" ("amount", "availableAt", "blockHeight", "id", "timestamp", "txHash", "user") SELECT "amount", "availableAt", "blockHeight", "id", "timestamp", "txHash", "user" FROM "WithdrawalRequest";
DROP TABLE "WithdrawalRequest";
ALTER TABLE "new_WithdrawalRequest" RENAME TO "WithdrawalRequest";
CREATE UNIQUE INDEX "WithdrawalRequest_txHash_key" ON "WithdrawalRequest"("txHash");
CREATE INDEX "WithdrawalRequest_user_idx" ON "WithdrawalRequest"("user");
CREATE INDEX "WithdrawalRequest_timestamp_idx" ON "WithdrawalRequest"("timestamp");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
