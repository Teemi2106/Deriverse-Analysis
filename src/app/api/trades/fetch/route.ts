import { NextResponse } from 'next/server';
import { HeliusIntegration } from '@/lib/helius';

export async function POST(request: Request) {
  try {
    const { walletAddress } = await request.json();

    if (!walletAddress) {
      return NextResponse.json({ error: 'Wallet address is required' }, { status: 400 });
    }

    const helius = new HeliusIntegration();
    const rawTransactions = await helius.fetchTransactions(walletAddress);
    
    // Parse transactions here or return raw for client to process (better to process on server)
    // For MVP/Demo without real Helius key, we might return empty or mock
    
    return NextResponse.json({ 
      success: true, 
      transactions: rawTransactions,
      message: 'Transactions fetched successfully' 
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch trades' }, { status: 500 });
  }
}
