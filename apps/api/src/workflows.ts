import { proxyActivities } from '@temporalio/workflow';
import type * as activities from './activities';
import type { Hotel, SearchInput, SearchResult, Supplier } from './types';

const supplierActivity = proxyActivities<typeof activities>({
  startToCloseTimeout: '5 seconds',
  retry: { maximumAttempts: 3, initialInterval: '300ms', backoffCoefficient: 1 }
});

export async function compareHotelRates(input: SearchInput): Promise<SearchResult> {
  const suppliers: Supplier[] = ['Supplier A', 'Supplier B'];
  const responses = await Promise.allSettled(
    suppliers.map(supplier => supplierActivity.fetchHotels(supplier, input))
  );
  const hotels: Hotel[] = responses.flatMap(item => item.status === 'fulfilled' ? item.value : []);

  if (hotels.length === 0) {
    if (responses.every(item => item.status === 'rejected')) {
      return {
        hotels: [],
        bestHotel: null,
        message: 'Both suppliers failed. Please try again.',
      };
    }
  
    return {
      hotels: [],
      bestHotel: null,
      message: 'No hotels found.',
    };
  }

  hotels.sort((a, b) => a.price - b.price || a.supplier.localeCompare(b.supplier));
  return { hotels, bestHotel: hotels[0] };
}
