'use client';

import { useEffect, useMemo } from 'react';
import { useWallet, ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { db } from '@/lib/db';
import { useAnalyticsStore } from '@/store/useAnalyticsStore';
import { HeliusIntegration } from '@/lib/helius';
import { AppTrade } from '@/lib/types';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { PhantomWalletAdapter, SolflareWalletAdapter } from '@solana/wallet-adapter-wallets';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { clusterApiUrl } from '@solana/web3.js';

// Default styles that can be overridden by your app
import '@solana/wallet-adapter-react-ui/styles.css';

// Helper component to handle data fetching
function WalletDataFetcher() {
  const { publicKey, connected } = useWallet();
  // We need to import these here or pass them down, but since it's the same file, we can just use hooks
  // preventing circular dependency if that was the issue
  // But wait, the standard way is fine. Im just moving code.

  // We need the store
  const { setTrades, setLoading, setError } = useAnalyticsStore();

  useEffect(() => {
    async function fetchData() {
      if (connected && publicKey) {
        setLoading(true);
        
        try {
          // Clear existing data from persistent storage (Dexie) and store
          await db.trades.clear(); 
          setTrades([]); 
          
          console.log('Wallet connected:', publicKey.toBase58());
          
          const helius = new HeliusIntegration();
          const txs = await helius.fetchTransactions(publicKey.toBase58());
          
          if (txs && txs.length > 0) {
             console.log('Fetched raw transactions:', txs);
             const parsedTrades = txs
                .map((tx) => helius.parseTransaction(tx, publicKey.toBase58()))
                .filter((t): t is AppTrade => t !== null);
             
             if (parsedTrades.length > 0) {
               console.log('Parsed trades:', parsedTrades);
               // Option: Save these to Dexie for persistence
               await db.trades.bulkAdd(parsedTrades as any);
               setTrades(parsedTrades);
             } else {
               console.log('No parseable trades found');
             }
          } else {
             console.log('No transactions found or API key missing');
          }

        } catch (err) {
          console.error('Error fetching wallet data:', err);
          setError('Failed to sync wallet data');
        } finally {
          setLoading(false);
        }
      } else if (!connected) {
        // Optional: clear trades on disconnect if we want strict wallet-only view
        // await db.trades.clear();
        setTrades([]);
      }
    }

    fetchData();
  }, [connected, publicKey, setTrades, setLoading, setError]);

  return null;
}

export function ClientWalletProvider({ children }: { children: React.ReactNode }) {
  // The network can be set to 'devnet', 'testnet', or 'mainnet-beta'.
  const network = WalletAdapterNetwork.Devnet;

  // You can also provide a custom RPC endpoint.
  const endpoint = useMemo(() => clusterApiUrl(network), [network]);

  const wallets = useMemo(
    () => [
      new PhantomWalletAdapter(),
      new SolflareWalletAdapter(),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [network]
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <WalletDataFetcher />
          {children}
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}
