import type { Listing } from '../types';
import { Bed, Bath, Car, Square, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import { StatusPill } from './StatusPill';
import { Link } from 'react-router-dom';
import { useState } from 'react';

interface ListingCardProps {
  listing: Listing;
}

import { LOCALE, CURRENCY_CODE } from '../constants';

export function ListingCard({ listing }: ListingCardProps) {
  const [currentImage, setCurrentImage] = useState(0);

  const formatter = new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: CURRENCY_CODE,
    maximumFractionDigits: 0,
  });

  const nextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImage((prev) => (prev === listing.images.length - 1 ? 0 : prev + 1));
  };

  const prevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImage((prev) => (prev === 0 ? listing.images.length - 1 : prev - 1));
  };

  const goToImage = (e: React.MouseEvent, idx: number) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImage(idx);
  };

  return (
    <Link 
      to={`/listings/${listing.id}`}
      className="group bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-primary-500/50 transition-all hover:shadow-xl hover:shadow-primary-500/10 flex flex-col sm:flex-row h-auto sm:h-64"
    >
      {/* LEFT: Image */}
      <div className="relative w-full sm:w-[40%] h-48 sm:h-full flex-shrink-0 overflow-hidden group/slider">
        <img 
          src={listing.images[currentImage] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=1000&auto=format&fit=crop'} 
          alt={`${listing.title} image`}
          className="w-full h-full object-cover transition-transform duration-500"
        />
        
        {listing.images && listing.images.length > 1 && (
          <>
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-2 opacity-0 group-hover/slider:opacity-100 transition-opacity z-10">
              <button 
                onClick={prevImage}
                className="w-8 h-8 rounded-full bg-slate-950/60 backdrop-blur text-white flex items-center justify-center hover:bg-slate-950/90 shadow-lg"
              >
                 <ChevronLeft size={18} />
              </button>
              <button 
                onClick={nextImage}
                className="w-8 h-8 rounded-full bg-slate-950/60 backdrop-blur text-white flex items-center justify-center hover:bg-slate-950/90 shadow-lg"
              >
                 <ChevronRight size={18} />
              </button>
            </div>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/40 backdrop-blur-sm border border-white/10 z-10 opacity-0 group-hover/slider:opacity-100 transition-opacity duration-300">
                {listing.images.map((_: any, i: number) => (
                  <button 
                    key={i} 
                    onClick={(e) => goToImage(e, i)}
                    className={`w-1.5 h-1.5 rounded-full transition-all ${i === currentImage ? 'bg-white w-3' : 'bg-white/40 hover:bg-white/70'}`}
                    aria-label={`Go to image ${i + 1}`}
                  />
                ))}
            </div>
          </>
        )}

        <div className="absolute top-4 left-4 z-10">
          <StatusPill status={listing.status} />
        </div>
      </div>
      
      {/* RIGHT: Feed Content */}
      <div className="p-6 flex flex-col flex-1 bg-slate-900/50">
        <div className="flex justify-between items-start mb-2">
          <div className="text-[11px] font-bold uppercase tracking-widest text-primary-500 bg-primary-500/10 px-2.5 py-1 rounded-lg">
            {listing.property_type}
          </div>
          <div className="text-3xl font-black text-slate-100">
            {formatter.format(listing.price)}
          </div>
        </div>
        
        <h3 className="text-xl font-bold text-slate-200 mb-1 line-clamp-1 group-hover:text-primary-500 transition-colors">
          {listing.title}
        </h3>
        <div className="text-slate-500 text-sm mb-auto line-clamp-1 flex items-center gap-1.5 font-medium">
          <MapPin size={14} className="opacity-70" /> {listing.municipality}-{listing.ward_number}, {listing.district}
        </div>
        
        <div className="flex items-center gap-6 text-slate-400 text-sm border-t border-slate-800 pt-5 mt-5">
          {listing.property_type !== 'land' && (
            <>
              <div className="flex items-center gap-2 font-bold bg-slate-950/40 px-3 py-1.5 rounded-lg border border-slate-800/50">
                <Bed size={16} className="text-primary-500" />
                <span>{listing.bedrooms} Beds</span>
              </div>
              <div className="flex items-center gap-2 font-bold bg-slate-950/40 px-3 py-1.5 rounded-lg border border-slate-800/50">
                <Bath size={16} className="text-primary-500" />
                <span>{listing.bathrooms} Baths</span>
              </div>
              {listing.car_spaces !== undefined && (
                <div className="flex items-center gap-2 font-bold hidden sm:flex bg-slate-950/40 px-3 py-1.5 rounded-lg border border-slate-800/50">
                  <Car size={16} className="text-primary-500" />
                  <span>{listing.car_spaces} Cars</span>
                </div>
              )}
            </>
          )}
          {listing.land_size_m2 && (
            <div className="flex items-center gap-2 font-bold ml-auto bg-slate-950/40 px-3 py-1.5 rounded-lg border border-slate-800/50 text-slate-300">
              <Square size={14} className="text-primary-500" />
              <span>{listing.land_size_m2}m²</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
