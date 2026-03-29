export interface AuthState {
  token: string | null;
  isAdmin: boolean;
  setAuth: (token: string, isAdmin: boolean) => void;
  logout: () => void;
}

export interface Agent {
  id: string;
  name: string;
  phone?: string;
  agency_name?: string;
  avatar_url?: string;
}

export interface Listing {
  id: string;
  title: string;
  price: number;
  district: string;
  municipality: string;
  ward_number: string;
  property_type: string;
  bedrooms: number;
  bathrooms: number;
  car_spaces?: number;
  land_size_m2?: number;
  status: 'active' | 'under_offer' | 'sold';
  images: string[];
  agent?: Agent;
  created_at: string;
  description?: string;
  internal_notes?: string;
}

export type PropertyType = 'house' | 'unit' | 'townhouse' | 'land';


export interface PaginatedListings {
  items: Listing[];
  next_cursor: string | null;
  total: number;
}
