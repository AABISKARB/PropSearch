import { useParams, Link, useNavigate } from 'react-router-dom';
import { useListing } from '../hooks/useListings';
import { useMutation } from '@tanstack/react-query';
import { listingsApi } from '../api';
import { useAuthStore } from '../store/authStore';
import { AgentCard } from '../components/AgentCard';
import { InternalNotesPanel } from '../components/InternalNotesPanel';
import { StatusPill } from '../components/StatusPill';
import { AdminBadge } from '../components/AdminBadge';
import { 
  ArrowLeft, Bed, Bath, Car, Square, Calendar, 
  MapPin, Share2, Heart, ChevronLeft, ChevronRight,
  Loader2, Edit, Trash2
} from 'lucide-react';
import { useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { LOCALE, CURRENCY_CODE } from '../constants';

export function DetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: listing, isLoading, isError } = useListing(id || '');
  const { isAdmin, token } = useAuthStore();
  const [currentImage, setCurrentImage] = useState(0);
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const currentUserId = token ? (jwtDecode(token) as any).sub : null;
  const isOwner = listing?.agent?.id === currentUserId;

  const deleteMutation = useMutation({
    mutationFn: () => listingsApi.delete(id!),
    onSuccess: () => {
      setDeleteSuccess(true);
      setTimeout(() => navigate('/'), 2000);
    }
  });

  const handleDelete = () => {
    if (confirm("Are you sure you want to permanently delete this property?")) {
      deleteMutation.mutate();
    }
  };

  const formatter = new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: CURRENCY_CODE,
    maximumFractionDigits: 0,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-slate-500 gap-4">
        <Loader2 className="animate-spin text-primary-500" size={40} />
        <p className="font-medium">Loading property details...</p>
      </div>
    );
  }

  if (isError || !listing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-bold text-slate-100 mb-2">Property Not Found</h2>
        <p className="text-slate-400 mb-8">The property you're looking for might have been removed or is temporarily unavailable.</p>
        <Link to="/" className="text-primary-500 font-semibold flex items-center gap-2">
          <ArrowLeft size={18} /> Back to Search
        </Link>
      </div>
    );
  }

  if (deleteSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-rose-500/10 border border-rose-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Trash2 size={40} className="text-rose-500" />
          </div>
          <h2 className="text-3xl font-black text-slate-100 tracking-tight">Listing Deleted</h2>
          <p className="text-slate-400 text-lg">Your property has been permanently removed.<br />Redirecting to your feed...</p>
        </div>
      </div>
    );
  }

  const images = listing.images.length > 0 ? listing.images : ['https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=1000&auto=format&fit=crop'];

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <nav className="mb-8 flex items-center justify-between">
        <Link to="/" className="text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-2 text-sm font-medium">
          <ArrowLeft size={16} /> Back to listings
        </Link>
        <div className="flex items-center gap-3">
          <button className="p-2 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition-colors">
            <Share2 size={18} />
          </button>
          <button className="p-2 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-500 transition-colors outline-none">
            <Heart size={18} />
          </button>
        </div>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-10">
          {/* Hero Image Section */}
          <section className="relative rounded-3xl overflow-hidden aspect-[16/9] shadow-2xl group">
            <img 
              src={images[currentImage]} 
              className="w-full h-full object-cover transition-all duration-300"
              alt={listing.title}
            />
            {images.length > 1 && (
              <>
                <button 
                  onClick={() => setCurrentImage((prev) => (prev === 0 ? images.length - 1 : prev - 1))}
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-950/50 backdrop-blur-md text-white border border-white/10 hover:bg-slate-950/80 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <ChevronLeft size={24} />
                </button>
                <button 
                   onClick={() => setCurrentImage((prev) => (prev === images.length - 1 ? 0 : prev + 1))}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-950/50 backdrop-blur-md text-white border border-white/10 hover:bg-slate-950/80 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <ChevronRight size={24} />
                </button>
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/40 backdrop-blur-sm border border-white/10">
                  {images.map((_: any, i: number) => (
                    <button 
                      key={i} 
                      onClick={() => setCurrentImage(i)}
                      className={`w-1.5 h-1.5 rounded-full transition-all ${i === currentImage ? 'bg-white w-4' : 'bg-white/30 hover:bg-white/50'}`}
                      aria-label={`Go to slide ${i + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
          </section>

          {/* Property Info */}
          <section>
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <StatusPill status={listing.status} />
              <span className="bg-slate-900 text-slate-400 border border-slate-800 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                {listing.property_type}
              </span>
              {isAdmin && <AdminBadge />}
            </div>
            
            <h1 className="text-4xl font-extrabold text-slate-50 mb-2 leading-tight">
              {listing.title}
            </h1>
            <div className="flex items-center gap-2 text-slate-400 mb-6 font-medium">
              <MapPin size={18} className="text-primary-500" />
              {listing.municipality}-{listing.ward_number}, {listing.district}
            </div>

            <div className={`grid grid-cols-2 ${listing.property_type === 'land' ? 'sm:grid-cols-1' : 'sm:grid-cols-4'} gap-4 py-8 border-y border-slate-800/50 mb-10`}>
              {listing.property_type !== 'land' && (
                <>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center text-primary-500">
                      <Bed size={20} />
                    </div>
                    <div>
                      <p className="text-xl font-bold text-slate-50">{listing.bedrooms}</p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Beds</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center text-primary-500">
                      <Bath size={20} />
                    </div>
                    <div>
                      <p className="text-xl font-bold text-slate-50">{listing.bathrooms}</p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Baths</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center text-primary-500">
                      <Car size={20} />
                    </div>
                    <div>
                      <p className="text-xl font-bold text-slate-50">{listing.car_spaces || 0}</p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Cars</p>
                    </div>
                  </div>
                </>
              )}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center text-primary-500">
                  <Square size={20} />
                </div>
                <div>
                  <p className="text-xl font-bold text-slate-50">{listing.land_size_m2 || 0}m²</p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Land</p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-slate-100">Description</h2>
              <div className="text-slate-300 leading-relaxed text-lg whitespace-pre-wrap">
                {listing.description || "No description provided."}
              </div>
            </div>
          </section>

          <section className="bg-slate-900/30 border border-slate-800 rounded-3xl p-8 flex items-center gap-6">
             <Calendar size={24} className="text-slate-500" />
             <div>
                <p className="text-sm text-slate-500 font-medium">Listed on</p>
                <p className="text-slate-200 font-bold">{new Date(listing.created_at).toLocaleDateString()}</p>
             </div>
          </section>
        </div>

        <aside className="space-y-8">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
             <p className="text-slate-500 text-sm font-bold uppercase tracking-widest mb-1">Guide Price</p>
             <h2 className="text-4xl font-black text-slate-50 mb-6">{formatter.format(listing.price)}</h2>
              {isOwner ? (
                <div className="space-y-3">
                  <Link to={`/listings/${listing.id}/edit`} className="w-full bg-primary-500 text-slate-50 rounded-xl py-4 font-bold flex items-center justify-center gap-2 hover:bg-primary-400 transition-colors shadow-lg shadow-primary-500/20">
                    <Edit size={20} /> Edit Property
                  </Link>
                  <button 
                    onClick={() => setShowDeleteModal(true)}
                    disabled={deleteMutation.isPending}
                    className="w-full bg-transparent border border-rose-500/50 text-rose-500 rounded-xl py-3.5 font-bold flex items-center justify-center gap-2 hover:bg-rose-500 hover:border-rose-500 hover:text-white transition-all shadow-lg"
                  >
                    <Trash2 size={20} />
                    Delete Property
                  </button>
                </div>
             ) : (
                <button className="w-full bg-[#DE8E8E] text-slate-950 rounded-xl py-4 font-extrabold hover:bg-[#c97979] transition-all shadow-lg shadow-[#DE8E8E]/20">
                  Make an Offer
                </button>
             )}
          </div>

          {isAdmin && <InternalNotesPanel notes={listing.internal_notes} />}
          
          {listing.agent && <AgentCard agent={listing.agent} />}
        </aside>
      </div>

      {showDeleteModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 max-w-md w-full shadow-2xl">
            <div className="w-16 h-16 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 text-rose-500">
              <Trash2 size={32} />
            </div>
            <h3 className="text-2xl font-bold text-center text-slate-100 mb-2">Delete Property?</h3>
            <p className="text-slate-400 text-center mb-8">This action cannot be undone. Are you sure you want to permanently remove this listing?</p>
            
            <div className="flex gap-4">
              <button 
                onClick={() => setShowDeleteModal(false)}
                disabled={deleteMutation.isPending}
                className="flex-1 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => deleteMutation.mutate()}
                disabled={deleteMutation.isPending}
                className="flex-1 py-3.5 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-rose-500/20"
              >
                {deleteMutation.isPending ? <Loader2 size={18} className="animate-spin" /> : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
