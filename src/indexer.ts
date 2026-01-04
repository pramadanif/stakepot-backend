import { PrismaClient } from "@prisma/client";
import { config } from "./config";
import {
  getLatestBlock,
  getBlockByHeight,
  Deploy,
  rpcCall,
} from "./casper";
import { sleep } from "./utils";
import {
  CasperEvent,
  DepositEvent,
  WithdrawalRequestEvent,
  WithdrawalClaimedEvent,
  DrawExecutedEvent,
} from "./types";

const prisma = new PrismaClient();

/**
 * Decode Odra events from contract execution.
 * In a real implementation, you would parse the Deploy output
 * and extract events from the execution results.
 *
 * For MVP, we'll create a simplified decoder that extracts event data
 * from contract calls. Production would use Odra event schema.
 */
export function decodeOdraEvents(
  deploy: Deploy,
  txHash: string,
  blockHeight: number,
  timestamp: BigInt
): CasperEvent[] {
  const events: CasperEvent[] = [];

  // Extract entry point and args from session/payment
  let entryPoint = "";
  let args: Array<[string, unknown]> = [];

  if (deploy.session?.StoredContractByHash) {
    entryPoint = deploy.session.StoredContractByHash.entry_point || "";
    args = deploy.session.StoredContractByHash.args || [];
  } else if (deploy.payment?.StoredContractByHash) {
    entryPoint = deploy.payment.StoredContractByHash.entry_point || "";
    args = deploy.payment.StoredContractByHash.args || [];
  }

  // Parse entry points
  if (entryPoint === "deposit") {
    const user = deploy.header.account;
    const amount = extractArgValue(args, "amount") || "0";
    const totalTickets = extractArgValue(args, "tickets") || "0";

    events.push({
      type: "Deposited",
      user,
      amount,
      totalTickets,
      timestamp,
      txHash,
      blockHeight,
    } as DepositEvent);
  }

  if (entryPoint === "request_withdrawal") {
    const user = deploy.header.account;
    const amount = extractArgValue(args, "amount") || "0";
    const availableAt = BigInt(extractArgValue(args, "available_at") || "0");

    events.push({
      type: "WithdrawalRequested",
      user,
      amount,
      availableAt,
      timestamp,
      txHash,
      blockHeight,
    } as WithdrawalRequestEvent);
  }

  if (entryPoint === "claim_withdrawal") {
    const user = deploy.header.account;
    const amount = extractArgValue(args, "amount") || "0";

    events.push({
      type: "WithdrawalClaimed",
      user,
      amount,
      timestamp,
      txHash,
      blockHeight,
    } as WithdrawalClaimedEvent);
  }

  if (entryPoint === "execute_draw") {
    const round = parseInt(extractArgValue(args, "round") || "1");
    const winner = extractArgValue(args, "winner") || "";
    const prize = extractArgValue(args, "prize") || "0";

    events.push({
      type: "DrawExecuted",
      round,
      winner,
      prize,
      timestamp,
      txHash,
      blockHeight,
    } as DrawExecutedEvent);
  }

  return events;
}

/**
 * Extract argument value from Casper deploy args array
 */
function extractArgValue(
  args: Array<[string, unknown]>,
  argName: string
): string {
  const arg = args.find(([name]) => name === argName);
  if (!arg) return "";

  const value = arg[1];
  if (typeof value === "string") return value;
  if (typeof value === "number") return value.toString();
  if (typeof value === "object" && value !== null) {
    return JSON.stringify(value);
  }

  return "";
}

/**
 * Process and store events into the database
 */
export async function storeEvent(event: CasperEvent): Promise<void> {
  try {
    if (event.type === "Deposited") {
      const e = event as DepositEvent;
      await prisma.deposit.upsert({
        where: { txHash: e.txHash },
        update: {},
        create: {
          user: e.user,
          amount: e.amount,
          totalTickets: e.totalTickets,
          txHash: e.txHash,
          timestamp: e.timestamp as unknown as number | bigint,
          blockHeight: e.blockHeight,
        },
      });
    } else if (event.type === "WithdrawalRequested") {
      const e = event as WithdrawalRequestEvent;
      await prisma.withdrawalRequest.upsert({
        where: { txHash: e.txHash },
        update: {},
        create: {
          user: e.user,
          amount: e.amount,
          availableAt: e.availableAt as unknown as number | bigint,
          txHash: e.txHash,
          timestamp: e.timestamp as unknown as number | bigint,
          blockHeight: e.blockHeight,
        },
      });
    } else if (event.type === "WithdrawalClaimed") {
      const e = event as WithdrawalClaimedEvent;
      await prisma.withdrawalClaim.upsert({
        where: { txHash: e.txHash },
        update: {},
        create: {
          user: e.user,
          amount: e.amount,
          txHash: e.txHash,
          timestamp: e.timestamp as unknown as number | bigint,
          blockHeight: e.blockHeight,
        },
      });
    } else if (event.type === "DrawExecuted") {
      const e = event as DrawExecutedEvent;
      await prisma.draw.create({
        data: {
          round: e.round,
          winner: e.winner,
          prize: e.prize,
          txHash: e.txHash,
          timestamp: e.timestamp as unknown as number | bigint,
          blockHeight: e.blockHeight,
        },
      });
    }
  } catch (error) {
    if ((error as any).code !== "P2002") {
      throw error;
    }
  }
}

/**
 * Get the last processed block height from the database
 */
export async function getLastProcessedBlock(): Promise<number> {
  const state = await prisma.indexerState.findFirst();
  return state?.lastProcessedBlock || 0;
}

/**
 * Update the last processed block height
 */
export async function updateLastProcessedBlock(height: number): Promise<void> {
  const existing = await prisma.indexerState.findFirst();

  if (existing) {
    await prisma.indexerState.update({
      where: { id: existing.id },
      data: {
        lastProcessedBlock: height,
        lastUpdateTime: BigInt(Date.now()),
      },
    });
  } else {
    await prisma.indexerState.create({
      data: {
        lastProcessedBlock: height,
        lastUpdateTime: BigInt(Date.now()),
      },
    });
  }
}

/**
 * Check if a deploy targets the CasperPot contract
 */
export function isTargetingCasperPot(
  deploy: Deploy,
  contractHash: string
): boolean {
  const sessionTarget = deploy.session?.StoredContractByHash?.hash;
  const paymentTarget = deploy.payment?.StoredContractByHash?.hash;

  const normalizedHash = contractHash.replace("hash-", "");

  return !!(
    (sessionTarget && typeof sessionTarget === "string" && sessionTarget.toLowerCase().includes(normalizedHash)) ||
    (paymentTarget && typeof paymentTarget === "string" && paymentTarget.toLowerCase().includes(normalizedHash))
  );
}

/**
 * Helper to unwrap block from various Casper versions
 */
function unwrapBlock(res: any): any {
  let blockData = res.block || res.block_with_signatures;

  if (blockData && blockData.block) {
    blockData = blockData.block;
  }

  if (blockData && blockData.Version2) {
    blockData = blockData.Version2;
  }

  if (blockData && blockData.block) {
    blockData = blockData.block;
  }

  return blockData;
}

/**
 * Main indexer loop
 */
export async function startIndexer(): Promise<void> {
  console.log("🚀 Starting event indexer...");

  const pollingInterval = config.pollingInterval;

  while (true) {
    try {
      // Get the latest block
      const latestBlockRes = await getLatestBlock(config.casperNodeUrl);
      const blockData = unwrapBlock(latestBlockRes);

      // Handle wrapper "block" key (Casper 2.0 structure often has nested block)
      // if (blockData && blockData.block) {
      //   blockData = blockData.block;
      // }

      // Handle Version2 structure
      // if (blockData && blockData.Version2) {
      //   blockData = blockData.Version2;
      // }

      // Sometimes Version2 wraps another "block"
      // if (blockData && blockData.block) {
      //   blockData = blockData.block;
      // }

      if (!blockData || !blockData.header) {
        console.log("⚠️  Invalid block structure, retrying...");
        if (blockData) console.log("Final Block keys:", Object.keys(blockData));
        await sleep(pollingInterval);
        continue;
      }
      const latestHeight = blockData.header.height;

      // Get last processed block
      let lastProcessed = await getLastProcessedBlock();
      if (lastProcessed === 0) {
        console.log(`📍 Starting indexer from block ${latestHeight}`);
        lastProcessed = latestHeight - 1;
      }

      // Process new blocks
      for (let height = lastProcessed + 1; height <= latestHeight; height++) {
        try {
          const blockRes = await getBlockByHeight(config.casperNodeUrl, height);
          const block = unwrapBlock(blockRes);

          if (!block || !block.header) {
            console.warn(`⚠️  Block ${height} not found or invalid format`);
            continue;
          }

          const blockHash = block.hash;
          const blockTimestamp = BigInt(
            Math.floor(new Date(block.header.timestamp).getTime() / 1000)
          );

          // Query block info to get deploy hashes (simplified approach)
          const blockInfo = await rpcCall<any>(
            config.casperNodeUrl,
            "chain_get_block",
            {
              block_identifier: {
                Height: height,
              },
            }
          );

          const deployHashes = blockInfo?.block?.body?.deploy_hashes || [];

          // Process each deploy
          for (const deployHash of deployHashes) {
            try {
              const deploy = await rpcCall<Deploy>(
                config.casperNodeUrl,
                "info_get_deploy",
                {
                  deploy_hash: deployHash,
                }
              );

              // Check if this deploy targets our contract
              if (isTargetingCasperPot(deploy, config.casperpotContractHash)) {
                // Decode events
                const events = decodeOdraEvents(
                  deploy,
                  deployHash,
                  height,
                  blockTimestamp
                );

                // Store events
                for (const event of events) {
                  await storeEvent(event);
                  console.log(
                    `✅ Indexed ${event.type} at block ${height}:`,
                    event
                  );
                }
              }
            } catch (error) {
              console.error(
                `⚠️  Error processing deploy ${deployHash}:`,
                error
              );
            }
          }

          // Update last processed block
          await updateLastProcessedBlock(height);
          console.log(`✔️  Processed block ${height}`);
        } catch (error) {
          console.error(`⚠️  Error processing block ${height}:`, error);
        }
      }

      // Wait before next poll
      await new Promise((resolve) => setTimeout(resolve, pollingInterval));
    } catch (error) {
      console.error("❌ Indexer error:", error);
      await new Promise((resolve) => setTimeout(resolve, pollingInterval));
    }
  }
}
