import { NextResponse } from 'next/server';

const GROQ_API_KEY = (process.env.GROQ_API_KEY || process.env.NEXT_PUBLIC_GROQ_API_KEY || '').trim();
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export async function POST(req: Request) {
  if (!GROQ_API_KEY) {
    console.error('AI Proxy Error: GROQ_API_KEY is not defined in environment variables.');
    return NextResponse.json({ error: 'Groq API Key not configured' }, { status: 500 });
  }

  try {
    const body = await req.json();
    const { action, metrics, componentName, data } = body;

    // Sample data if it's too large to avoid token limits
    let processedData = data;
    if (Array.isArray(data) && data.length > 40) {
        const step = Math.ceil(data.length / 40);
        processedData = data.filter((_, i) => i % step === 0);
    }

    let prompt = '';
    let model = 'llama-3.3-70b-versatile';
    let max_tokens = 500;

    if (action === 'analyzeRisk') {
      prompt = `
        You are an expert quantitative risk manager and trading coach. 
        Analyze the following trading performance metrics and provide a concise, professional critique and actionable advice.
        
        Metrics:
        - Max Drawdown: $${metrics.maxDrawdown.toFixed(2)}
        - Sharpe Ratio: ${metrics.sharpeRatio.toFixed(2)}
        - Win Rate: ${(metrics.winRate * 100).toFixed(1)}%
        - Total Trades: ${metrics.totalTrades}
        - Profit Factor: ${metrics.profitFactor.toFixed(2)}
        - Volatility (StdDev): $${metrics.volatility.toFixed(2)}
        
        Guidelines:
        1. Be direct and data-driven.
        2. Identify the biggest risk factor.
        3. Suggest one specific adjustment.
        4. Keep the response under 150 words.
        5. Use a professional but encouraging tone.
      `;
    } else if (action === 'getInsight') {
      model = 'llama-3.3-70b-versatile';
      max_tokens = 150;
      prompt = `
        You are an expert trading data analyst. Analyze the following data for a "${componentName}" component and provide a very concise (max 2 sentences) insight or piece of advice.
        
        Data:
        ${JSON.stringify(processedData)}
        
        Guidelines:
        1. Be specific to the numbers provided.
        2. If performance is good, explain why. If poor, suggest one fix.
        3. Use professional trading terminology.
        4. Do not include introductory text like "Based on the data...".
      `;
    } else {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    console.log(`AI Proxy [${action}]: Calling Groq with model ${model}`);

    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: 'You are a professional trading risk advisor.' },
          { role: 'user', content: prompt }
        ],
        temperature: action === 'analyzeRisk' ? 0.7 : 0.5,
        max_tokens,
      }),
    });

    if (!response.ok) {
        const error = await response.json();
        const errorMsg = error.error?.message || 'Groq API error';
        console.error(`AI Proxy [${action}] Groq Error:`, errorMsg);
        return NextResponse.json({ error: errorMsg }, { status: response.status });
    }

    const result = await response.json();
    return NextResponse.json({ content: result.choices[0].message.content });

  } catch (error: any) {
    console.error('AI Proxy Internal Error:', error.message);
    return NextResponse.json({ 
        error: error.message || 'Internal server error',
        details: 'Check server logs for details'
    }, { status: 500 });
  }
}
