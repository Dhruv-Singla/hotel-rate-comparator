'use client';
import { useState, type FormEvent } from 'react';

type Hotel = { hotelId: string; name: string; price: number; supplier: string };
type Result = { workflowId: string; hotels: Hotel[]; bestHotel: Hotel | null; message?: string };
const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export default function Home() {
  const [city, setCity] = useState('Jaipur');
  const [checkIn, setCheckIn] = useState('2027-01-10');
  const [checkOut, setCheckOut] = useState('2027-01-12');
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setError(''); setResult(null);
    try {
      const response = await fetch(`${API}/api/search-hotels`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city, checkIn, checkOut })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Search failed.');
      setResult(data as Result);
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.'); }
    finally { setLoading(false); }
  }

  return <main className="container">
    <header><div className="logo">S</div><div><strong>StayScout</strong><small>HOTEL RATE COMPARATOR</small></div></header>
    <section className="intro"><p className="eyebrow">TRAVEL SMARTER</p><h1>Find your stay.<br/><span>Pay less.</span></h1><p>Compare hotel prices from two suppliers and find the lowest available rate.</p></section>
    <section className="panel"><h2>Search hotels</h2>
      <form onSubmit={search}>
        <label>City<input value={city} onChange={e => setCity(e.target.value)} minLength={2} required placeholder="Enter city" /></label>
        <div className="dates">
          <label>Check-in<input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)} required /></label>
          <label>Check-out<input type="date" min={checkIn} value={checkOut} onChange={e => setCheckOut(e.target.value)} required /></label>
        </div>
        <button disabled={loading}>{loading ? 'Comparing rates…' : 'Compare hotel rates →'}</button>
      </form>
    </section>
    {error && <p className="message error">{error}</p>}
    {result && <section className="panel results"><p className="eyebrow">COMPARISON COMPLETE</p><h2>Available rates</h2>
      {result.bestHotel ? <div className="winner"><small>LOWEST AVAILABLE RATE</small><h3>{result.bestHotel.name}</h3><p>{result.bestHotel.supplier} · {result.bestHotel.hotelId}</p><strong>₹{result.bestHotel.price.toLocaleString('en-IN')} <small>/ night</small></strong></div> : <p className="message">{result.message}</p>}
      {result.hotels.map(h => <div className="rate" key={`${h.supplier}-${h.hotelId}`}><span>{h.name}<small>{h.supplier}</small></span><strong>₹{h.price.toLocaleString('en-IN')}</strong></div>)}
      <p className="workflow">Temporal workflow: {result.workflowId}</p>
    </section>}
    <footer>Next.js · TypeScript · Express · Temporal</footer>
  </main>;
}
