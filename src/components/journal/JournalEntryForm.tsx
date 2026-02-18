'use client';

import { useState } from 'react';
// Let's use controlled inputs for zero-dependency simplicity in this artifact.
import { db } from '@/lib/db';
import { Loader2, Plus, Save } from 'lucide-react';
import { useAnalyticsStore } from '@/store/useAnalyticsStore';

export function JournalEntryForm() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    symbol: '',
    entryReason: '',
    exitReason: '',
    notes: '',
    lessons: '',
    tags: '',
    emotionalState: 'calm',
    riskAmount: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await db.journalEntries.add({
        symbol: formData.symbol.toUpperCase(),
        entryReason: formData.entryReason,
        exitReason: formData.exitReason,
        notes: formData.notes,
        lessons: formData.lessons,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        emotionalState: formData.emotionalState as 'calm' | 'excited' | 'anxious' | 'frustrated',
        riskAmount: Number(formData.riskAmount),
        tradeId: 'manual_' + Date.now(), // Placeholder linking
        timestamp: Date.now(),
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });

      setSuccess(true);
      setFormData({
        symbol: '',
        entryReason: '',
        exitReason: '',
        notes: '',
        lessons: '',
        tags: '',
        emotionalState: 'calm',
        riskAmount: '',
      });
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Failed to save entry:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-bg-secondary border border-white/5 rounded-xl p-6 shadow-sm">
      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
        <Plus className="w-5 h-5 text-accent-cyan" />
        New Journal Entry
      </h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-text-tertiary">Symbol</label>
            <input
              required
              type="text"
              placeholder="BTC/USD"
              value={formData.symbol}
              onChange={e => setFormData({...formData, symbol: e.target.value})}
              className="w-full h-10 px-3 bg-bg-input rounded-lg border border-white/5 text-text-primary focus:outline-none focus:border-accent-purple"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-text-tertiary">Risk Amount ($)</label>
            <input
              type="number"
              placeholder="100"
              value={formData.riskAmount}
              onChange={e => setFormData({...formData, riskAmount: e.target.value})}
              className="w-full h-10 px-3 bg-bg-input rounded-lg border border-white/5 text-text-primary focus:outline-none focus:border-accent-purple"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-text-tertiary">Entry Reason</label>
          <textarea
            required
            rows={2}
            value={formData.entryReason}
            onChange={e => setFormData({...formData, entryReason: e.target.value})}
            className="w-full p-3 bg-bg-input rounded-lg border border-white/5 text-text-primary focus:outline-none focus:border-accent-purple resize-none"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-text-tertiary">Exit Reason / Outcome</label>
          <textarea
            rows={2}
            value={formData.exitReason}
            onChange={e => setFormData({...formData, exitReason: e.target.value})}
            className="w-full p-3 bg-bg-input rounded-lg border border-white/5 text-text-primary focus:outline-none focus:border-accent-purple resize-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           <div className="space-y-1">
            <label className="text-xs font-semibold text-text-tertiary">Tags (comma separated)</label>
            <input
              type="text"
              placeholder="breakout, trendline, reversal"
              value={formData.tags}
              onChange={e => setFormData({...formData, tags: e.target.value})}
              className="w-full h-10 px-3 bg-bg-input rounded-lg border border-white/5 text-text-primary focus:outline-none focus:border-accent-purple"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-text-tertiary">Emotional State</label>
            <select
              value={formData.emotionalState}
              onChange={e => setFormData({...formData, emotionalState: e.target.value})}
              className="w-full h-10 px-3 bg-bg-input rounded-lg border border-white/5 text-text-primary focus:outline-none focus:border-accent-purple"
            >
              <option value="calm">😌 Calm</option>
              <option value="excited">🤩 Excited</option>
              <option value="anxious">😰 Anxious</option>
              <option value="frustrated">😤 Frustrated</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-10 rounded-lg bg-accent-purple hover:bg-accent-purple/90 text-white font-medium flex items-center justify-center gap-2 transition-colors"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {success ? 'Saved!' : 'Save Entry'}
        </button>
      </form>
    </div>
  );
}
