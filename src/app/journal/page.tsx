'use client';

import { JournalEntryForm } from '@/components/journal/JournalEntryForm';
import { JournalEntryList } from '@/components/journal/JournalEntryList';

export default function JournalPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white mb-2">Trading Journal</h1>
        <p className="text-text-secondary">Document your trades, emotions, and lessons learned.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Form */}
        <div className="lg:col-span-1">
          <div className="sticky top-20">
            <JournalEntryForm />
          </div>
        </div>

        {/* Right Column: List */}
        <div className="lg:col-span-2">
           <JournalEntryList />
        </div>
      </div>
    </div>
  );
}
