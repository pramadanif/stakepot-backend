/**
 * Utility functions for common operations
 */

/**
 * Convert CSPR (with decimals) to smallest unit
 */
export function csprToSmallestUnit(cspr: number | string): string {
  const value = typeof cspr === "string" ? parseFloat(cspr) : cspr;
  const smallest = Math.floor(value * 1e9).toString();
  return smallest;
}

/**
 * Convert smallest unit to CSPR
 */
export function smallestUnitToCspr(smallestUnit: string | BigInt): number {
  const value =
    typeof smallestUnit === "string"
      ? BigInt(smallestUnit)
      : smallestUnit;
  return Number(value) / 1e9;
}

/**
 * Format large numbers with commas
 */
export function formatNumber(num: string | number): string {
  const n = typeof num === "string" ? parseFloat(num) : num;
  return n.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

/**
 * Normalize Casper address (lowercase, remove 0x)
 */
export function normalizeAddress(address: string): string {
  return address.toLowerCase().replace(/^0x/, "");
}

/**
 * Truncate address for display
 */
export function truncateAddress(address: string, chars = 6): string {
  const normalized = normalizeAddress(address);
  return `${normalized.slice(0, chars)}...${normalized.slice(-chars)}`;
}

/**
 * Check if string is valid hex
 */
export function isValidHex(str: string): boolean {
  return /^[a-f0-9]*$/i.test(str);
}

/**
 * Get timestamp in seconds
 */
export function getCurrentTimestamp(): number {
  return Math.floor(Date.now() / 1000);
}

/**
 * Sleep for ms milliseconds
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retry function with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  initialDelayMs = 1000
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      const delayMs = initialDelayMs * Math.pow(2, attempt);
      console.log(
        `Retry attempt ${attempt + 1}/${maxRetries} after ${delayMs}ms...`
      );
      await sleep(delayMs);
    }
  }

  throw new Error(
    `Failed after ${maxRetries} retries: ${lastError?.message}`
  );
}
