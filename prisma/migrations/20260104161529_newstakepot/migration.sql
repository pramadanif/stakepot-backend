/*
  Warnings:

  - Added the required column `txHash` to the `Draw` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Draw" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "round" INTEGER NOT NULL,
    "winner" TEXT NOT NULL,
    "prize" TEXT NOT NULL,
    "txHash" TEXT NOT NULL,
    "timestamp" BIGINT NOT NULL,
    "blockHeight" INTEGER NOT NULL
);
INSERT INTO "new_Draw" ("blockHeight", "id", "prize", "round", "timestamp", "winner") SELECT "blockHeight", "id", "prize", "round", "timestamp", "winner" FROM "Draw";
DROP TABLE "Draw";
ALTER TABLE "new_Draw" RENAME TO "Draw";
CREATE UNIQUE INDEX "Draw_txHash_key" ON "Draw"("txHash");
CREATE INDEX "Draw_round_idx" ON "Draw"("round");
CREATE INDEX "Draw_timestamp_idx" ON "Draw"("timestamp");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
