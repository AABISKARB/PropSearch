import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useListings } from '../hooks/useListings';
import { FilterSidebar } from '../components/FilterSidebar';
import { ListingCard } from '../components/ListingCard';
import { Search as SearchIcon, Loader2 } from 'lucide-react';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<Record<string, any>>({});
  const observerTarget = useRef<HTMLDivElement>(null);

  // Sync filters from URL on mount
  useEffect(() => {
    const params: Record<string, any> = {};
    searchParams.forEach((value, key) => {
      params[key] = value;
    });
    setFilters(params);
  }, [searchParams]);

  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } = useListings(filters);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => {
      if (observerTarget.current) observer.unobserve(observerTarget.current);
    };
  }, [observerTarget.current, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleFilterChange = (key: string, value: any) => {
    const newFilters = { ...filters, [key]: value };
    if (!value) delete newFilters[key];
    
    // Always reset cursor on filter change
    delete newFilters.cursor;
    
    setFilters(newFilters);
    setSearchParams(newFilters);
  };

  const clearFilters = () => {
    setFilters({});
    setSearchParams({});
  };

  const allItems = data?.pages.flatMap(page => page.items) || [];
  const total = data?.pages[0]?.total || 0;

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-[1500px] w-full mx-auto">
      <header className="mb-12">
        <h1 className="text-4xl font-extrabold text-slate-100 tracking-tight mb-2">
          Find your next <span className="text-primary-500">property</span>
        </h1>
        <p className="text-slate-400">Discover hundreds of verified listings from top agents.</p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-96 flex-shrink-0">
          <FilterSidebar 
            filters={filters} 
            onFilterChange={handleFilterChange}
            onClear={clearFilters}
          />
        </aside>

        <main className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-slate-200">
              {total} results found
            </h2>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-32 text-slate-500 gap-4">
              <Loader2 className="animate-spin text-primary-500" size={40} />
              <p className="font-medium">Searching properties...</p>
            </div>
          ) : isError ? (
            <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-12 text-center">
              <p className="text-rose-400 font-medium">Failed to fetch listings. Please try again later.</p>
            </div>
          ) : allItems.length === 0 ? (
            <div className="bg-slate-900/50 border border-slate-800 border-dashed rounded-3xl py-32 flex flex-col items-center text-center px-6">
              <div className="w-16 h-16 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-center mb-6 text-slate-600">
                <SearchIcon size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-200 mb-2">No properties matched your search</h3>
              <p className="text-slate-500 max-w-sm">Try adjusted your filters or searching in a different area.</p>
              <button 
                onClick={clearFilters}
                className="mt-6 text-primary-400 hover:text-primary-300 font-semibold"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-6 w-full max-w-4xl">
              {allItems.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
              
              {hasNextPage && (
                <div ref={observerTarget} className="flex justify-center py-8">
                  {isFetchingNextPage && <Loader2 className="animate-spin text-primary-500" size={32} />}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
