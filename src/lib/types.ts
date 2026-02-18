import Decimal from 'decimal.js';

export interface Trade {
  id?: number; // Dexie uses number for auto-increment by default, or string if uuid
  walletAddress: string;
  symbol: string;
  entryTime: number; // Stored as timestamp for Dexie indexing
  entryPrice: number; // Stored as number for Dexie
  exitTime?: number;
  exitPrice?: number;
  quantity: number;
  direction: 'long' | 'short';
  fees: number;
  orderType: 'market' | 'limit' | 'conditional';
  status: 'open' | 'closed';
  transactionSignature: string;
  createdAt: number;
}

// Application-level Trade object (with Decimals)
export interface AppTrade extends Omit<Trade, 'entryPrice' | 'exitPrice' | 'quantity' | 'fees'> {
  entryPrice: Decimal;
  exitPrice?: Decimal;
  quantity: Decimal;
  fees: Decimal;
}

export interface JournalEntry {
  id?: number;
  tradeId: string; // Reference to Trade transactionSignature (or internal id)
  symbol: string;
  timestamp: number;
  entryReason: string;
  exitReason?: string;
  notes: string;
  lessons: string;
  tags: string[];
  emotionalState?: 'calm' | 'excited' | 'anxious' | 'frustrated';
  riskAmount: number;
  setupType?: string;
  createdAt: number;
  updatedAt: number;
}

export interface PortfolioMetrics {
  totalPnL: Decimal;
  totalRealized: Decimal;
  totalUnrealized: Decimal;
  roi: number;
  winRate: number;
  winningTrades: number;
  losingTrades: number;
  totalTrades: number;
  avgDuration: number; // in milliseconds
  totalFees: Decimal;
  maxWin: Decimal;
  maxLoss: Decimal;
  avgWin: Decimal;
  avgLoss: Decimal;
  longShortRatio: number;
  longTrades: number;
  shortTrades: number;
  volume: Decimal;
  bestDay: Decimal;
  worstDay: Decimal;
  profitFactor: number;
  sharpeRatio: number;
  maxDrawdown: number;
}
