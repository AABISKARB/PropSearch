import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface StatusPillProps {
  status: 'active' | 'under_offer' | 'sold';
}

export function StatusPill({ status }: StatusPillProps) {
  const styles = {
    active: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    under_offer: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    sold: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
  };

  const labels = {
    active: 'Active',
    under_offer: 'Under Offer',
    sold: 'Sold',
  };

  return (
    <span className={cn(
      "px-2 py-0.5 rounded-full text-xs font-medium border",
      styles[status]
    )}>
      {labels[status]}
    </span>
  );
}
