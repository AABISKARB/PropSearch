import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  onNext: () => void;
  onPrev: () => void;
  hasPrev: boolean;
  hasNext: boolean;
  total: number;
  currentCount: number;
}

export function Pagination({ onNext, onPrev, hasPrev, hasNext, total, currentCount }: PaginationProps) {
  return (
    <div className="flex items-center justify-between py-8 border-t border-slate-800/50">
      <p className="text-sm text-slate-400">
        Showing <span className="text-slate-200 font-medium">{currentCount}</span> of <span className="text-slate-200 font-medium">{total}</span> properties
      </p>
      
      <div className="flex gap-2">
        <button
          onClick={onPrev}
          disabled={!hasPrev}
          className="p-2 rounded-lg border border-slate-800 bg-slate-900/50 text-slate-400 hover:text-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          onClick={onNext}
          disabled={!hasNext}
          className="p-2 rounded-lg border border-slate-800 bg-slate-900/50 text-slate-400 hover:text-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
}
