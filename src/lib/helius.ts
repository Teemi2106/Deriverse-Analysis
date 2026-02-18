import { Connection, PublicKey } from '@solana/web3.js';
import { type AppTrade } from './types';
import Decimal from 'decimal.js';

const HELIUS_API_KEY = (process.env.NEXT_PUBLIC_HELIUS_API_KEY || '').trim();
const RPC_ENDPOINT = process.env.NEXT_PUBLIC_RPC_ENDPOINT || 'https://api.devnet.solana.com';

export class HeliusIntegration {
  private connection: Connection;

  constructor() {
    this.connection = new Connection(RPC_ENDPOINT);
  }

  async getBalance(walletAddress: string): Promise<number> {
    try {
      const pubkey = new PublicKey(walletAddress);
      const balance = await this.connection.getBalance(pubkey);
      return balance / 1e9; // Convert lamports to SOL
    } catch (error) {
      console.error('Error fetching balance:', error);
      return 0;
    }
  }

  async fetchTransactions(walletAddress: string): Promise<any[]> {
    if (!HELIUS_API_KEY) {
      console.warn('HELIUS_API_KEY not found. Returning empty array.');
      return [];
    }

    const url = `https://api.helius.xyz/v0/addresses/${walletAddress}/transactions?api-key=${HELIUS_API_KEY}`;
    
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Helius API error: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching transactions:', error);
      return [];
    }
  }

  parseTransaction(tx: any, walletAddress: string): AppTrade | null {
    try {
      const signature = tx.signature;
      const timestamp = tx.timestamp;
      const fee = new Decimal(tx.fee || 0).div(1e9);
      
      // Attempt to identify a transfer
      // Priority: Token Transfer > Native Transfer
      
      let symbol = 'UNKNOWN';
      let quantity = new Decimal(0);
      let direction: 'long' | 'short' = 'long';
      let price = new Decimal(0);

      // Check Native Transfers (SOL)
      const nativeTransfer = tx.nativeTransfers?.find((t: any) => 
        t.fromUserAccount === walletAddress || t.toUserAccount === walletAddress
      );

      if (nativeTransfer) {
        symbol = 'SOL';
        quantity = new Decimal(nativeTransfer.amount).div(1e9); // Helius native amount is lamports? No, usually documented. checking... 
        // Helius v0 API: nativeTransfers amount is in lamports usually. 
        // Let's assume lamports for safety or check docs. 
        // Actually Helius docs say amount is in Lamports.
        
        if (nativeTransfer.fromUserAccount === walletAddress) {
          direction = 'short'; // Outgoing
        } else {
          direction = 'long'; // Incoming
        }
      } 
      // Basic Token Transfer handling could go here
      else if (tx.tokenTransfers && tx.tokenTransfers.length > 0) {
          const t = tx.tokenTransfers[0];
          symbol = t.mint.slice(0, 4) + '...'; // Abbreviate mint
          quantity = new Decimal(t.tokenAmount);
           if (t.fromUserAccount === walletAddress) {
            direction = 'short';
          } else {
            direction = 'long';
          }
      }

      if (symbol === 'UNKNOWN') return null;

      // Construct AppTrade
      const trade: AppTrade = {
        id: undefined, // Let Dexie handle or generate hash
        walletAddress,
        symbol,
        entryTime: timestamp * 1000,
        entryPrice: price, // Unknown for transfers
        exitTime: undefined,
        exitPrice: undefined,
        quantity,
        direction,
        fees: fee,
        orderType: 'market', // Assumption
        status: 'closed', // Transactions are historical
        transactionSignature: signature,
        createdAt: Date.now()
      };

      return trade;
    } catch (e) {
      console.error('Error parsing transaction:', e);
      return null;
    }
  }
}
