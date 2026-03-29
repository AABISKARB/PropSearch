import { StickyNote, AlertTriangle } from 'lucide-react';

interface InternalNotesPanelProps {
  notes?: string;
}

export function InternalNotesPanel({ notes }: InternalNotesPanelProps) {
  if (!notes) return null;

  return (
    <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-2xl overflow-hidden mb-8">
      <div className="bg-indigo-500/10 px-6 py-3 border-b border-indigo-500/20 flex items-center justify-between">
        <div className="flex items-center gap-2 text-indigo-400">
          <StickyNote size={18} />
          <span className="text-sm font-bold uppercase tracking-wider">Internal Admin Notes</span>
        </div>
        <div className="flex items-center gap-1.5 text-indigo-400 font-medium text-xs">
          <AlertTriangle size={14} />
          Visible to Admins Only
        </div>
      </div>
      <div className="p-6">
        <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
          {notes}
        </p>
      </div>
    </div>
  );
}
