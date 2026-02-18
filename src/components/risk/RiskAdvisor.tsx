'use client';

import { useState } from 'react';
import { Sparkles, Brain, RefreshCw, AlertCircle, Quote } from 'lucide-react';
import { AIService, type RiskAnalysisRequest } from '@/lib/ai';

interface RiskAdvisorProps {
  metrics: RiskAnalysisRequest;
}

export function RiskAdvisor({ metrics }: RiskAdvisorProps) {
  const [advice, setAdvice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAIAdvice = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await AIService.analyzeRisk(metrics);
      setAdvice(res);
    } catch (err) {
      setError('Failed to reach the AI advisor. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-bg-secondary border border-white/5 rounded-xl overflow-hidden shadow-lg">
      <div className="p-6 border-b border-white/5 flex justify-between items-center bg-gradient-to-r from-accent-purple/5 to-accent-cyan/5">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-accent-cyan" />
          <h3 className="text-lg font-bold text-white">AI Risk Advisor</h3>
        </div>
        <button
          onClick={getAIAdvice}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-1.5 bg-accent-purple hover:bg-accent-purple/90 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition-all shadow-sm active:scale-95"
        >
          {loading ? (
            <RefreshCw className="w-3 h-3 animate-spin" />
          ) : (
            <Sparkles className="w-3 h-3" />
          )}
          {advice ? 'Refresh Advice' : 'Analyze Risk'}
        </button>
      </div>

      <div className="p-6 min-h-[120px] flex flex-col justify-center">
        {loading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-4 bg-white/5 rounded w-3/4"></div>
            <div className="h-4 bg-white/5 rounded w-full"></div>
            <div className="h-4 bg-white/5 rounded w-5/6"></div>
          </div>
        ) : advice ? (
          <div className="relative">
            <Quote className="absolute -left-2 -top-2 w-8 h-8 text-white/5 -z-10" />
            <div className="text-text-secondary text-sm leading-relaxed whitespace-pre-wrap">
              {advice}
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center gap-2 text-status-error text-sm">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        ) : (
          <div className="text-center">
            <p className="text-text-tertiary text-sm italic">
              Click "Analyze Risk" to get a deep-dive AI analysis of your trading patterns.
            </p>
          </div>
        )}
      </div>
      
      <div className="px-6 py-3 bg-white/5 border-t border-white/5">
        <p className="text-[10px] text-text-tertiary uppercase tracking-wider font-semibold">
          Powered by Groq Cloud • Llama 3.3
        </p>
      </div>
    </div>
  );
}
