export type Supplier = 'Supplier A' | 'Supplier B';
export interface SearchInput { city: string; checkIn: string; checkOut: string; }
export interface Hotel { hotelId: string; name: string; price: number; supplier: Supplier; }
export interface SearchResult { hotels: Hotel[]; bestHotel: Hotel | null; message?: string; }
