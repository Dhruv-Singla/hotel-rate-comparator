import { getHotels } from './suppliers';
import type { SearchInput, Supplier } from './types';

export async function fetchHotels(supplier: Supplier, input: SearchInput) {
  return getHotels(supplier, input);
}
