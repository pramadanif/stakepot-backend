export interface CasperEvent {
  type: "Deposited" | "WithdrawalRequested" | "WithdrawalClaimed" | "DrawExecuted";
  user?: string;
  amount?: string;
  totalTickets?: string;
  availableAt?: BigInt;
  round?: number;
  winner?: string;
  prize?: string;
  timestamp: BigInt;
  txHash: string;
  blockHeight: number;
}

export interface DepositEvent extends CasperEvent {
  type: "Deposited";
  user: string;
  amount: string;
  totalTickets: string;
}

export interface WithdrawalRequestEvent extends CasperEvent {
  type: "WithdrawalRequested";
  user: string;
  amount: string;
  availableAt: BigInt;
}

export interface WithdrawalClaimedEvent extends CasperEvent {
  type: "WithdrawalClaimed";
  user: string;
  amount: string;
}

export interface DrawExecutedEvent extends CasperEvent {
  type: "DrawExecuted";
  round: number;
  winner: string;
  prize: string;
}

export interface GlobalStats {
  totalDeposited: string;
  totalParticipants: number;
  totalTickets: string;
  currentRound: number;
  nextDrawTime: number;
  accumulatedYield: string;
}

export interface UserHistory {
  deposits: Array<{
    amount: string;
    totalTickets: string;
    txHash: string;
    timestamp: number;
  }>;
  withdrawRequests: Array<{
    amount: string;
    availableAt: number;
    txHash: string;
    timestamp: number;
  }>;
  withdrawClaims: Array<{
    amount: string;
    txHash: string;
    timestamp: number;
  }>;
}

export interface LeaderboardEntry {
  address: string;
  tickets: string;
  deposits: number;
}

export interface DrawRecord {
  round: number;
  winner: string;
  prize: string;
  timestamp: number;
}
