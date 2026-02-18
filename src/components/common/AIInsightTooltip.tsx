'use client';

import { useState, useRef, useEffect } from 'react';
import { Sparkles, Loader2, Info } from 'lucide-react';
import { AIService } from '@/lib/ai';

interface AIInsightTooltipProps {
  componentName: string;
  data: any;
}

export function AIInsightTooltip({ componentName, data }: AIInsightTooltipProps) {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const fetchInsight = async () => {
    if (insight || loading) return;
    setLoading(true);
    const result = await AIService.getComponentInsight(componentName, data);
    setInsight(result);
    setLoading(false);
  };

  const handleMouseEnter = () => {
    setIsOpen(true);
    fetchInsight();
  };

  const handleMouseLeave = () => {
    setIsOpen(false);
  };

  return (
    <div className="absolute top-3 right-3 z-10">
      <div 
        className="relative"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <button className="p-1.5 rounded-lg bg-accent-purple/10 border border-accent-purple/20 text-accent-purple hover:bg-accent-purple/20 transition-all shadow-sm">
          <Sparkles className="w-3.5 h-3.5" />
        </button>

        {isOpen && (
          <div className="absolute top-0 right-0 translate-x-1/2 -translate-y-full mb-2 w-64 p-4 bg-bg-secondary border border-white/10 rounded-xl shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200 backdrop-blur-md">
            <div className="flex items-center gap-2 mb-2 text-accent-purple">
              <Sparkles className="w-3.5 h-3.5" />
              <span className="text-xs font-bold uppercase tracking-wider">AI Insight</span>
            </div>
            
            {loading ? (
              <div className="flex items-center gap-2 text-text-tertiary">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span className="text-xs">Analyzing data...</span>
              </div>
            ) : (
              <p className="text-xs leading-relaxed text-text-primary">
                {insight}
              </p>
            )}
            
            <div className="mt-3 pt-2 border-t border-white/5 flex items-center gap-1.5 opacity-50">
              <Info className="w-2.5 h-2.5" />
              <span className="text-[10px]">Contextual analysis by Llama 3.1</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
