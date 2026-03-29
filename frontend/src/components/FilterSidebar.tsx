import { Search } from 'lucide-react';
import { PropertyType } from '../constants';

interface FilterSidebarProps {
  filters: Record<string, any>;
  onFilterChange: (key: string, value: any) => void;
  onClear: () => void;
}

export function FilterSidebar({ filters, onFilterChange, onClear }: FilterSidebarProps) {
  return (
    <div className="space-y-8 p-6 bg-slate-900/50 border border-slate-800 rounded-2xl h-fit">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-100">Filters</h3>
        <button 
          onClick={onClear}
          className="text-xs text-primary-400 hover:text-primary-300 transition-colors"
        >
          Clear all
        </button>
      </div>

      <div className="space-y-4">
        <label className="block text-sm font-medium text-slate-400">Search</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <input 
            type="text"
            placeholder="Districts, keywords..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-primary-500/50 transition-colors"
            value={filters.keyword || ''}
            onChange={(e) => onFilterChange('keyword', e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-4">
        <label className="block text-sm font-medium text-slate-400">Price Range</label>
        <div className="grid grid-cols-2 gap-3">
          <input 
            type="number"
            placeholder="Min"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-primary-500/50"
            value={filters.price_min || ''}
            onChange={(e) => onFilterChange('price_min', e.target.value)}
          />
          <input 
            type="number"
            placeholder="Max"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-primary-500/50"
            value={filters.price_max || ''}
            onChange={(e) => onFilterChange('price_max', e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-4">
        <label className="block text-sm font-medium text-slate-400">Bedrooms</label>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((num) => (
            <button
              key={num}
              onClick={() => onFilterChange('bedrooms', filters.bedrooms === num ? null : num)}
              className={`w-10 h-10 rounded-lg border text-sm font-medium transition-all ${
                filters.bedrooms === num 
                  ? 'bg-primary-500 border-primary-500 text-white' 
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              {num}+
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <label className="block text-sm font-medium text-slate-400">Property Type</label>
        <div className="space-y-2">
          {Object.values(PropertyType).map((type) => (
            <label key={type} className="flex items-center gap-3 cursor-pointer group">
              <div className="relative flex items-center">
                <input 
                  type="checkbox"
                  className="peer sr-only"
                  checked={filters.property_type === type}
                  onChange={() => onFilterChange('property_type', filters.property_type === type ? null : type)}
                />
                <div className="w-5 h-5 border border-slate-800 rounded bg-slate-950 peer-checked:bg-primary-500 peer-checked:border-primary-500 transition-all"></div>
                <div className="absolute inset-0 flex items-center justify-center text-white opacity-0 peer-checked:opacity-100 transition-opacity">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
              <span className="text-sm text-slate-400 group-hover:text-slate-300 capitalize">{type}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
