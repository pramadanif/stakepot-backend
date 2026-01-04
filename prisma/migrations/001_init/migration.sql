-- CreateTable
CREATE TABLE "Deposit" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user" TEXT NOT NULL,
    "amount" TEXT NOT NULL,
    "totalTickets" TEXT NOT NULL,
    "txHash" TEXT NOT NULL,
    "timestamp" INTEGER NOT NULL,
    "blockHeight" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "WithdrawalRequest" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user" TEXT NOT NULL,
    "amount" TEXT NOT NULL,
    "availableAt" INTEGER NOT NULL,
    "txHash" TEXT NOT NULL,
    "timestamp" INTEGER NOT NULL,
    "blockHeight" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "WithdrawalClaim" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user" TEXT NOT NULL,
    "amount" TEXT NOT NULL,
    "txHash" TEXT NOT NULL,
    "timestamp" INTEGER NOT NULL,
    "blockHeight" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "Draw" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "round" INTEGER NOT NULL,
    "winner" TEXT NOT NULL,
    "prize" TEXT NOT NULL,
    "timestamp" INTEGER NOT NULL,
    "blockHeight" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "IndexerState" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "lastProcessedBlock" INTEGER NOT NULL,
    "lastUpdateTime" INTEGER NOT NULL
);

-- CreateIndex
CREATE INDEX "Deposit_user_idx" ON "Deposit"("user");

-- CreateIndex
CREATE INDEX "Deposit_timestamp_idx" ON "Deposit"("timestamp");

-- CreateIndex
CREATE UNIQUE INDEX "Deposit_txHash_key" ON "Deposit"("txHash");

-- CreateIndex
CREATE INDEX "WithdrawalRequest_user_idx" ON "WithdrawalRequest"("user");

-- CreateIndex
CREATE INDEX "WithdrawalRequest_timestamp_idx" ON "WithdrawalRequest"("timestamp");

-- CreateIndex
CREATE UNIQUE INDEX "WithdrawalRequest_txHash_key" ON "WithdrawalRequest"("txHash");

-- CreateIndex
CREATE INDEX "WithdrawalClaim_user_idx" ON "WithdrawalClaim"("user");

-- CreateIndex
CREATE INDEX "WithdrawalClaim_timestamp_idx" ON "WithdrawalClaim"("timestamp");

-- CreateIndex
CREATE UNIQUE INDEX "WithdrawalClaim_txHash_key" ON "WithdrawalClaim"("txHash");

-- CreateIndex
CREATE INDEX "Draw_round_idx" ON "Draw"("round");

-- CreateIndex
CREATE INDEX "Draw_timestamp_idx" ON "Draw"("timestamp");
