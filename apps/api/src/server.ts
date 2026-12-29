import express from 'express';
import cors from 'cors';
import { randomUUID } from 'node:crypto';
import { Client, Connection } from '@temporalio/client';
import { getHotels } from './suppliers';
import type { SearchInput, Supplier } from './types';

const app = express();
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());
let clientPromise: Promise<Client> | undefined;
function getClient() {
  clientPromise ??= Connection.connect({ address: process.env.TEMPORAL_ADDRESS ?? 'localhost:7233' })
    .then(connection => new Client({ connection }));
  return clientPromise;
}

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.post('/supplierA/hotels', async (req, res) => {
  try { res.json(await getHotels('Supplier A', req.body as SearchInput)); }
  catch (error) { res.status(503).json({ error: error instanceof Error ? error.message : 'Supplier failed' }); }
});
app.post('/supplierB/hotels', async (req, res) => {
  try { res.json(await getHotels('Supplier B', req.body as SearchInput)); }
  catch (error) { res.status(503).json({ error: error instanceof Error ? error.message : 'Supplier failed' }); }
});
app.post('/api/search-hotels', async (req, res) => {
  const { city, checkIn, checkOut } = req.body as Partial<SearchInput>;
  if (!city?.trim() || !checkIn || !checkOut || new Date(checkOut) <= new Date(checkIn)) {
    return res.status(400).json({ error: 'Enter a city and valid check-in/check-out dates.' });
  }
  const workflowId = `hotel-search-${randomUUID()}`;
  try {
    const client = await getClient();
    const handle = await client.workflow.start('compareHotelRates', {
      taskQueue: 'hotel-search', workflowId,
      args: [{ city: city.trim(), checkIn, checkOut }]
    });
    // If the browser disconnects while waiting, ask Temporal to cancel the workflow.
    res.on('close', () => { if (!res.writableEnded) void handle.cancel().catch(() => undefined); });
    const result = await handle.result();
    if (!res.headersSent) return res.json({ workflowId, ...result });
  } catch (error) {
    return res.status(502).json({ error: error instanceof Error ? error.message : 'Hotel search failed.' });
  }
});

const port = Number(process.env.API_PORT ?? 4000);
app.listen(port, () => console.log(`API running at http://localhost:${port}`));
