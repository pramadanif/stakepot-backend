import express, { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import {
  GlobalStats,
  UserHistory,
  LeaderboardEntry,
  DrawRecord,
} from "./types";

const prisma = new PrismaClient();
export const router = express.Router();

/**
 * GET /stats
 * Returns global statistics about the pool
 */
router.get("/stats", async (_req: Request, res: Response) => {
  try {
    // Get all deposits
    const deposits = await prisma.deposit.findMany();
    const totalDeposited = deposits.reduce(
      (sum, d) => sum + BigInt(d.amount),
      BigInt(0)
    );
    const totalTickets = deposits.reduce(
      (sum, d) => sum + BigInt(d.totalTickets),
      BigInt(0)
    );
    const uniqueParticipants = new Set(deposits.map((d) => d.user)).size;

    // Get draw stats
    const draws = await prisma.draw.findMany({
      orderBy: { round: "desc" },
      take: 1,
    });
    const currentRound = draws.length > 0 ? draws[0].round + 1 : 1;

    // Estimate next draw time (for MVP, assume 7 days from latest draw or now)
    const lastDraw = draws[0];
    const nextDrawTime = lastDraw
      ? new Date(Number(lastDraw.timestamp) + 7 * 24 * 60 * 60 * 1000).getTime()
      : Date.now() + 7 * 24 * 60 * 60 * 1000;

    // For MVP, accumulated yield is 0 (would come from oracle)
    const accumulatedYield = "0";

    const stats: GlobalStats = {
      totalDeposited: totalDeposited.toString(),
      totalParticipants: uniqueParticipants,
      totalTickets: totalTickets.toString(),
      currentRound,
      nextDrawTime: Math.floor(nextDrawTime / 1000),
      accumulatedYield,
    };

    res.json(stats);
  } catch (error) {
    console.error("Error fetching stats:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

/**
 * GET /user/:address
 * Returns user history (deposits, withdrawals, etc)
 */
router.get("/user/:address", async (req: Request, res: Response) => {
  try {
    const { address } = req.params;

    // Normalize address (remove 0x prefix if present)
    const normalizedAddress = address.startsWith("0x")
      ? address.toLowerCase()
      : address.toLowerCase();

    const deposits = await prisma.deposit.findMany({
      where: { user: normalizedAddress },
      orderBy: { timestamp: "desc" },
    });

    const withdrawRequests = await prisma.withdrawalRequest.findMany({
      where: { user: normalizedAddress },
      orderBy: { timestamp: "desc" },
    });

    const withdrawClaims = await prisma.withdrawalClaim.findMany({
      where: { user: normalizedAddress },
      orderBy: { timestamp: "desc" },
    });

    const userHistory: UserHistory = {
      deposits: deposits.map((d) => ({
        amount: d.amount,
        totalTickets: d.totalTickets,
        txHash: d.txHash,
        timestamp: Number(d.timestamp),
      })),
      withdrawRequests: withdrawRequests.map((w) => ({
        amount: w.amount,
        availableAt: Number(w.availableAt),
        txHash: w.txHash,
        timestamp: Number(w.timestamp),
      })),
      withdrawClaims: withdrawClaims.map((c) => ({
        amount: c.amount,
        txHash: c.txHash,
        timestamp: Number(c.timestamp),
      })),
    };

    res.json(userHistory);
  } catch (error) {
    console.error("Error fetching user history:", error);
    res.status(500).json({ error: "Failed to fetch user history" });
  }
});

/**
 * GET /leaderboard
 * Returns top users by ticket count
 */
router.get("/leaderboard", async (_req: Request, res: Response) => {
  try {
    // Get top users by deposit count  instead of sum
    const topUsers = await prisma.deposit.groupBy({
      by: ["user"],
      _count: true,
      orderBy: {
        _count: {
          id: "desc",
        },
      },
      take: 100,
    });

    const leaderboard: LeaderboardEntry[] = topUsers.map((u) => ({
      address: u.user,
      tickets: "0", // Would need to calculate from actual blockchain
      deposits: typeof u._count === "number" ? u._count : 1,
    }));

    res.json(leaderboard);
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    res.status(500).json({ error: "Failed to fetch leaderboard" });
  }
});

/**
 * GET /draws
 * Returns draw history
 */
router.get("/draws", async (_req: Request, res: Response) => {
  try {
    const draws = await prisma.draw.findMany({
      orderBy: { round: "desc" },
    });

    const drawRecords: DrawRecord[] = draws.map((d) => ({
      round: d.round,
      winner: d.winner,
      prize: d.prize,
      timestamp: Number(d.timestamp),
    }));

    res.json(drawRecords);
  } catch (error) {
    console.error("Error fetching draws:", error);
    res.status(500).json({ error: "Failed to fetch draws" });
  }
});

/**
 * GET /health
 * Health check endpoint
 */
router.get("/health", async (_req: Request, res: Response) => {
  try {
    // Check DB connectivity
    await prisma.$queryRaw`SELECT 1`;

    res.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  } catch (error) {
    res.status(503).json({
      status: "unhealthy",
      timestamp: new Date().toISOString(),
      error: String(error),
    });
  }
});

/**
 * GET /metrics
 * Returns basic metrics
 */
router.get("/metrics", async (_req: Request, res: Response) => {
  try {
    const depositCount = await prisma.deposit.count();
    const withdrawalCount = await prisma.withdrawalRequest.count();
    const claimsCount = await prisma.withdrawalClaim.count();
    const drawsCount = await prisma.draw.count();

    res.json({
      deposits: depositCount,
      withdrawalRequests: withdrawalCount,
      withdrawalClaims: claimsCount,
      draws: drawsCount,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error fetching metrics:", error);
    res.status(500).json({ error: "Failed to fetch metrics" });
  }
});

/**
 * GET /jackpot
 * Returns current accumulated yield/jackpot
 */
router.get("/jackpot", async (_req: Request, res: Response) => {
  try {
    // In a real scenario, this would come from an oracle
    // For MVP, we can return 0
    res.json({
      accumulatedYield: "0",
      lastUpdate: new Date().toISOString(),
      note: "Yield is accumulated by the smart contract. This is a read-only endpoint.",
    });
  } catch (error) {
    console.error("Error fetching jackpot:", error);
    res.status(500).json({ error: "Failed to fetch jackpot" });
  }
});
