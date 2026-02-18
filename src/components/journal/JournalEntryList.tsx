'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { format } from 'date-fns';
import { Tag, Calendar, AlertCircle } from 'lucide-react';

export function JournalEntryList() {
  const entries = useLiveQuery(
    () => db.journalEntries.reverse().toArray()
  );

  if (!entries) return null;

  if (entries.length === 0) {
    return (
      <div className="text-center py-10 text-text-tertiary bg-bg-secondary rounded-xl border border-white/5">
        <p>No journal entries yet. Start logging your trades.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {entries.map(entry => (
        <div key={entry.id} className="bg-bg-secondary border border-white/5 rounded-xl p-5 hover:border-white/10 transition-colors">
          <div className="flex justify-between items-start mb-3">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h4 className="font-bold text-white text-lg">{entry.symbol}</h4>
                <div className="flex gap-1">
                  {entry.tags.map((tag: string) => (
                    <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-text-tertiary uppercase font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-text-tertiary">
                <Calendar className="w-3 h-3" />
                {format(entry.timestamp, 'MMM d, yyyy h:mm a')}
              </div>
            </div>
            {entry.riskAmount > 0 && (
              <div className="flex items-center gap-1 text-status-warning text-xs font-medium bg-status-warning/10 px-2 py-1 rounded">
                <AlertCircle className="w-3 h-3" />
                Risk: ${entry.riskAmount}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-text-tertiary uppercase">Entry Reason</span>
              <p className="text-sm text-text-secondary leading-relaxed bg-bg-tertiary/50 p-2 rounded-lg">
                {entry.entryReason}
              </p>
            </div>
            {entry.exitReason && (
              <div className="space-y-1">
                <span className="text-xs font-semibold text-text-tertiary uppercase">Exit / Outcome</span>
                <p className="text-sm text-text-secondary leading-relaxed bg-bg-tertiary/50 p-2 rounded-lg">
                  {entry.exitReason}
                </p>
              </div>
            )}
          </div>
          
          {entry.emotionalState && (
             <div className="mt-3 text-xs text-text-tertiary flex items-center gap-2">
                Feeling: <span className="text-text-secondary capitalize">{entry.emotionalState}</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
