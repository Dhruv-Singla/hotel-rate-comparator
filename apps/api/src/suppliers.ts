import type { Hotel, SearchInput, Supplier } from './types';

// Mock supplier APIs. Change the environment variable to demo a supplier condition.
export async function getHotels(supplier: Supplier, input: SearchInput): Promise<Hotel[]> {
  const key = supplier === 'Supplier A' ? 'SUPPLIER_A_MODE' : 'SUPPLIER_B_MODE';
  const mode = process.env[key] ?? 'normal';
  if (mode === 'slow') await new Promise(resolve => setTimeout(resolve, 7000));
  if (mode === 'error') throw new Error(`${supplier} is unavailable`);
  if (mode === 'empty') return [];
  if (mode === 'flaky') {
    const globalKey = `attempt_${supplier}`;
    const attempts = Number(process.env[globalKey] ?? 0) + 1;
    process.env[globalKey] = String(attempts);
    if (attempts <= 2) throw new Error(`${supplier} temporary failure`);
  }
  const base = supplier === 'Supplier A' ? 120 : 110;
  const prefix = supplier === 'Supplier A' ? 'A' : 'B';
  return [
    { hotelId: `${prefix}-101`, name: `${input.city} Grand Hotel`, price: base, supplier },
    { hotelId: `${prefix}-102`, name: `${input.city} Comfort Inn`, price: base + 25, supplier }
  ];
}
