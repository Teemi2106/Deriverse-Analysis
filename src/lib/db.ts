import Dexie, { type EntityTable } from 'dexie';
import { type Trade, type JournalEntry } from './types';

const db = new Dexie('DeriverseDatabase') as Dexie & {
  trades: EntityTable<Trade, 'id'>;
  journalEntries: EntityTable<JournalEntry, 'id'>;
};

// Schema declaration:
db.version(1).stores({
  trades: '++id, walletAddress, symbol, entryTime, status, transactionSignature',
  journalEntries: '++id, tradeId, timestamp, symbol',
});

export { db };
