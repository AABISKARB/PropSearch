import { Shield } from 'lucide-react';

export function AdminBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px] font-bold uppercase tracking-wider">
      <Shield size={10} />
      Admin
    </span>
  );
}
