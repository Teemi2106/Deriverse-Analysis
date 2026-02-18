'use client';

import { useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useAnalyticsStore } from '@/store/useAnalyticsStore';
import { HeliusIntegration } from '@/lib/helius';
import { AppTrade } from '@/lib/types';
import Decimal from 'decimal.js';

export function WalletDataFetcher() {
  const { publicKey, connected } = useWallet();
  const { setTrades, setLoading, setError } = useAnalyticsStore();

  useEffect(() => {
    async function fetchData() {
      if (connected && publicKey) {
        setLoading(true);
        console.log('Wallet connected:', publicKey.toBase58());
        
        try {
          const helius = new HeliusIntegration();
          // Fetch raw transactions (mock or real)
          // For now, checks if we have an API key in env, else it might return empty or mock
          const txs = await helius.fetchTransactions(publicKey.toBase58());
          
          if (txs.length > 0) {
             // In a real app, we'd parse these. 
             // For this demo, if Helius returns data, we might need to map it.
             // Since we haven't implemented the full parser, we might just log it 
             // or show a toast that "Real data fetching is ready but parser is in progress"
             console.log('Fetched transactions:', txs);
          } else {
             console.log('No transactions found or API key missing');
          }

        } catch (err) {
          console.error('Error fetching wallet data:', err);
          setError('Failed to sync wallet data');
        } finally {
          setLoading(false);
        }
      }
    }

    fetchData();
  }, [connected, publicKey, setTrades, setLoading, setError]);

  return null; // This component handles logic only
}
