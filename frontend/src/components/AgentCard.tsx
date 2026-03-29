import type { Agent } from '../types';
import { Phone, Mail, Building2 } from 'lucide-react';

interface AgentCardProps {
  agent: Agent;
}

export function AgentCard({ agent }: AgentCardProps) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sticky top-8">
      <div className="flex items-center gap-4 mb-6">
        <img 
          src={agent.avatar_url || 'https://i.pravatar.cc/150'} 
          alt={agent.name}
          className="w-16 h-16 rounded-full object-cover border-2 border-primary-500/20"
        />
        <div>
          <h3 className="font-bold text-lg text-slate-100">{agent.name}</h3>
          <div className="flex items-center gap-1.5 text-slate-400 text-sm">
            <Building2 size={14} />
            <span>{agent.agency_name}</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {agent.phone && (
          <a 
            href={`tel:${agent.phone}`}
            className="flex items-center gap-3 w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-sm font-medium text-slate-200 hover:border-primary-500/50 transition-colors"
          >
            <Phone size={18} className="text-primary-500" />
            {agent.phone}
          </a>
        )}
        <button className="flex items-center gap-3 w-full bg-primary-500 rounded-xl py-3 px-4 text-sm font-bold text-white hover:bg-primary-600 transition-colors shadow-lg shadow-primary-500/20">
          <Mail size={18} />
          Email Agent
        </button>
      </div>
    </div>
  );
}
