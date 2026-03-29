import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { listingsApi } from '../api';
import {
  Home, DollarSign, MapPin, Bed, Bath, Car, Square,
  FileText, Image, Plus, X, Loader2, ArrowLeft, CheckCircle2, AlertCircle, UploadCloud
} from 'lucide-react';

import { PropertyType, CURRENCY_SYMBOL } from '../constants';

const PROPERTY_TYPES = [PropertyType.HOUSE, PropertyType.LAND];

export function ListPropertyPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    district: '',
    municipality: '',
    ward_number: '',
    property_type: PropertyType.HOUSE,
    bedrooms: '3',
    bathrooms: '2',
    car_spaces: '1',
    land_size_m2: '',
  });
  const [imageUrls, setImageUrls] = useState<string[]>(['']);
  const [success, setSuccess] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const mutation = useMutation({
    mutationFn: () => listingsApi.create({
      ...form,
      price: parseFloat(form.price),
      bedrooms: form.property_type === PropertyType.LAND ? 0 : parseInt(form.bedrooms),
      bathrooms: form.property_type === PropertyType.LAND ? 0 : parseInt(form.bathrooms),
      car_spaces: form.property_type === PropertyType.LAND ? null : (form.car_spaces ? parseInt(form.car_spaces) : null),
      land_size_m2: form.land_size_m2 ? parseFloat(form.land_size_m2) : null,
      images: imageUrls.filter(url => url.trim() !== ''),
    }),
    onSuccess: (data) => {
      setSuccess(true);
      setTimeout(() => navigate(`/listings/${data.id}`), 2000);
    },
  });

  const update = (field: string, value: string) =>
    setForm(prev => ({ ...prev, [field]: value }));

  const removeImage = (i: number) => setImageUrls(prev => prev.filter((_, idx) => idx !== i));
  const addUrlField = () => {
    if (imageUrls.filter(u => u.trim() !== '').length >= 5) {
      alert("Maximum 5 images allowed.");
      return;
    }
    setImageUrls(prev => [...prev, '']);
  };
  const updateUrlField = (i: number, val: string) =>
    setImageUrls(prev => prev.map((u, idx) => idx === i ? val : u));

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    const validCount = imageUrls.filter(u => u.trim() !== '').length;
    if (validCount + e.target.files.length > 5) {
      alert(`You can only have up to 5 images total. You currently have ${validCount}.`);
      e.target.value = '';
      return;
    }

    setIsUploading(true);
    try {
      const newUrls: string[] = [];
      for (let i = 0; i < e.target.files.length; i++) {
        const res = await listingsApi.uploadImage(e.target.files[i]);
        if (res.url) newUrls.push(res.url);
      }
      setImageUrls(prev => [...prev.filter(u => u.trim() !== ''), ...newUrls]);
    } catch (err) {
      alert("Failed to upload images. Please try again.");
    } finally {
      setIsUploading(false);
      e.target.value = ''; // reset input
    }
  };

  const hasValidImages = imageUrls.filter(u => u.trim() !== '').length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasValidImages) {
      alert("You must provide at least 1 image.");
      return;
    }
    mutation.mutate();
  };


  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 size={48} className="text-emerald-400" />
          </div>
          <h2 className="text-2xl font-bold text-slate-100">Property Published!</h2>
          <p className="text-slate-400">Your listing is now live. Redirecting you to the listing page…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 pt-24 pb-16 px-4">
      {/* Hero header */}
      <div className="max-w-3xl mx-auto mb-10">
        <Link to="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-300 transition-colors text-sm mb-8">
          <ArrowLeft size={16} /> Back to Search
        </Link>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-primary-500/10 border border-primary-500/20 rounded-2xl flex items-center justify-center text-primary-500 flex-shrink-0">
            <Home size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-100 tracking-tight">List a Property</h1>
            <p className="text-slate-500 mt-1">Fill out the details below to publish your property on the feed.</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-8">

        {/* Error banner */}
        {mutation.isError && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-400 text-sm font-medium">
            <AlertCircle size={18} className="flex-shrink-0" />
            {(mutation.error as any)?.message || 'Something went wrong. Please try again.'}
          </div>
        )}

        {/* Section: Basic Info */}
        <Section title="Basic Information" icon={<FileText size={18} />}>
          <div className="space-y-4">
            <Field label="Listing Title">
              <input
                type="text"
                required
                minLength={5}
                value={form.title}
                onChange={e => update('title', e.target.value)}
                className={inputCls}
                placeholder="e.g. Stunning 4BR Family Home with Pool"
              />
            </Field>
            <Field label="Description">
              <textarea
                required
                rows={4}
                value={form.description}
                onChange={e => update('description', e.target.value)}
                className={inputCls + ' resize-none'}
                placeholder="Describe the property, features, nearby amenities…"
              />
            </Field>
          </div>
        </Section>

        <Section title="Price" icon={<DollarSign size={18} />}>
          <Field label={`Asking Price (${CURRENCY_SYMBOL})`}>
            <div className="relative">
              <span className="absolute inset-y-0 left-4 flex items-center text-slate-500 font-bold">{CURRENCY_SYMBOL}</span>
              <input
                type="number"
                required
                min={1}
                value={form.price}
                onChange={e => update('price', e.target.value)}
                className={inputCls + ' pl-12'}
                placeholder="850000"
              />
            </div>
          </Field>
        </Section>

        {/* Section: Location */}
        <Section title="Location" icon={<MapPin size={18} />}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <Field label="District">
                <input
                  type="text"
                  required
                  value={form.district}
                  onChange={e => update('district', e.target.value)}
                  className={inputCls}
                  placeholder="Kathmandu"
                />
              </Field>
            </div>
            <div>
              <Field label="Municipality">
                <input
                  type="text"
                  required
                  value={form.municipality}
                  onChange={e => update('municipality', e.target.value)}
                  className={inputCls}
                  placeholder="Kirtipur"
                />
              </Field>
            </div>
            <div>
              <Field label="Ward Number">
                <input
                  type="text"
                  required
                  value={form.ward_number}
                  onChange={e => update('ward_number', e.target.value)}
                  className={inputCls}
                  placeholder="4"
                />
              </Field>
            </div>
          </div>
        </Section>

        {/* Section: Property Details */}
        <Section title="Property Details" icon={<Home size={18} />}>
          <div className="space-y-4">
            <Field label="Property Type">
              <div className="grid grid-cols-2 gap-2 max-w-xs">
                {PROPERTY_TYPES.map(type => (
                  <button
                    type="button"
                    key={type}
                    onClick={() => update('property_type', type)}
                    className={`py-2.5 px-3 rounded-xl text-sm font-bold capitalize border transition-all ${
                      form.property_type === type
                        ? 'bg-primary-500 border-primary-500 text-white shadow-lg shadow-primary-500/20'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </Field>
            <div className={`grid gap-4 ${form.property_type === 'land' ? 'grid-cols-1 sm:grid-cols-1' : 'grid-cols-2 sm:grid-cols-4'}`}>
              {form.property_type !== 'land' && (
                <>
                  <Field label="Bedrooms" icon={<Bed size={14} />}>
                    <input type="number" required min={0} max={30} value={form.bedrooms}
                      onChange={e => update('bedrooms', e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Bathrooms" icon={<Bath size={14} />}>
                    <input type="number" required min={0} max={30} value={form.bathrooms}
                      onChange={e => update('bathrooms', e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Car Spaces" icon={<Car size={14} />}>
                    <input type="number" min={0} max={20} value={form.car_spaces}
                      onChange={e => update('car_spaces', e.target.value)} className={inputCls} />
                  </Field>
                </>
              )}
              <Field label="Land Size (m²)" icon={<Square size={14} />}>
                <input type="number" min={1} required={form.property_type === 'land'} value={form.land_size_m2}
                  onChange={e => update('land_size_m2', e.target.value)} className={inputCls}
                  placeholder="450" />
              </Field>
            </div>
          </div>
        </Section>

        {/* Section: Images */}
        <Section title="Property Images" icon={<Image size={18} />}>
          <div className="flex flex-col gap-4">
            
            <div className="relative border-2 border-dashed border-slate-700 hover:border-primary-500/50 rounded-2xl p-8 transition-colors bg-slate-900/50 flex flex-col items-center justify-center text-center group cursor-pointer">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileUpload}
                disabled={isUploading}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-wait"
              />
              <div className="w-14 h-14 bg-slate-800 group-hover:bg-primary-500/10 rounded-full flex items-center justify-center mb-4 transition-colors">
                {isUploading ? (
                  <Loader2 className="animate-spin text-primary-500" size={24} />
                ) : (
                  <UploadCloud className="text-slate-400 group-hover:text-primary-400 transition-colors" size={24} />
                )}
              </div>
              <h3 className="text-sm font-bold text-slate-200 mb-1">
                {isUploading ? 'Uploading...' : 'Click to upload from your laptop (Max 5)'}
              </h3>
              <p className="text-xs text-slate-500 max-w-[200px]">
                Supported formats: JPG, PNG. Select multiple files at once.
              </p>
            </div>


            {/* Image previews */}
            {imageUrls.some(u => u.trim()) && (
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {imageUrls.filter(u => u.trim()).map((url, i) => (
                  <div key={i} className="aspect-video rounded-xl overflow-hidden bg-slate-800 border border-slate-700 relative group">
                    <img src={url} alt={`Preview ${i + 1}`} className="w-full h-full object-cover transition-transform group-hover:scale-110"
                      onError={e => { (e.target as HTMLImageElement).src = 'https://placehold.co/400x225/1e293b/64748b?text=Invalid+URL'; }} />
                    <button 
                      type="button" 
                      onClick={() => removeImage(i)}
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-rose-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Section>

        {/* Submit */}
        <button
          type="submit"
          disabled={mutation.isPending || !hasValidImages}
          className="w-full py-4 bg-primary-500 hover:bg-primary-600 disabled:bg-primary-500/50 disabled:cursor-not-allowed text-white font-bold rounded-2xl shadow-lg shadow-primary-500/25 transition-all active:scale-[0.99] flex items-center justify-center gap-3 text-lg"
        >
          {mutation.isPending ? (
            <><Loader2 size={22} className="animate-spin" /> Publishing…</>
          ) : (
            <><Home size={22} /> Publish Listing</>
          )}
        </button>
      </form>
    </div>
  );
}

// ─── helpers ────────────────────────────────────────────────────────────────

const inputCls = 'w-full bg-slate-900 border border-slate-700 rounded-xl py-3 px-4 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 transition-all';

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
      <div className="flex items-center gap-2.5 mb-5 text-primary-500 font-bold">
        {icon}
        <span className="text-slate-200">{title}</span>
      </div>
      {children}
    </div>
  );
}

function Field({ label, icon, children }: { label: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-1.5 text-sm font-bold text-slate-400">
        {icon}{label}
      </label>
      {children}
    </div>
  );
}
