export enum PropertyType {
  HOUSE = 'house',
  UNIT = 'unit',
  TOWNHOUSE = 'townhouse',
  LAND = 'land',
}

export enum PropertyStatus {
  ACTIVE = 'active',
  UNDER_OFFER = 'under_offer',
  SOLD = 'sold',
}

export const CURRENCY_SYMBOL = 'NRs';
export const CURRENCY_CODE = 'NPR';
export const LOCALE = 'ne-NP';

export const API_BASE_URL = import.meta.env.VITE_API_URL || '';
