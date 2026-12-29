
import { TestWorkflowEnvironment } from '@temporalio/testing';
import { Worker } from '@temporalio/worker';
import type { Hotel, SearchInput, Supplier } from '../src/types';

jest.setTimeout(15000);

const input: SearchInput = {
  city: 'Jaipur',
  checkIn: '2027-01-10',
  checkOut: '2027-01-12',
};

const hotel = (supplier: Supplier, price: number): Hotel => ({
  hotelId: supplier,
  name: 'Test Hotel',
  price,
  supplier,
});

describe('compareHotelRates', () => {
  let env: TestWorkflowEnvironment | undefined;

  afterEach(async () => {
    await env?.teardown();
    env = undefined;
  });


  async function runWith(a: Hotel[] | Error, b: Hotel[] | Error) {
    env = await TestWorkflowEnvironment.createTimeSkipping();
  
    const worker = await Worker.create({
      connection: env.nativeConnection,
      taskQueue: 'test-hotel',
      workflowsPath: require.resolve('../src/workflows'),
      activities: {
        fetchHotels: async (supplier: Supplier) => {
          const value = supplier === 'Supplier A' ? a : b;
          if (value instanceof Error) throw value;
          return value;
        },
      },
    });
  
    const workerRun = worker.run();
  
    try {
      const handle = await env.client.workflow.start('compareHotelRates', {
        taskQueue: 'test-hotel',
        workflowId: `test-${Date.now()}-${Math.random()}`,
        args: [input],
      });
  
      // Wait for the workflow result, including expected failures.
      return await handle.result();
    } finally {
      worker.shutdown();
      await workerRun;
    }
  }
  

  test('returns A when A is cheaper', async () => {
    const result = await runWith(
      [hotel('Supplier A', 90)],
      [hotel('Supplier B', 100)]
    );
    expect(result.bestHotel?.supplier).toBe('Supplier A');
  });

  test('returns B when B is cheaper', async () => {
    const result = await runWith(
      [hotel('Supplier A', 110)],
      [hotel('Supplier B', 90)]
    );
    expect(result.bestHotel?.supplier).toBe('Supplier B');
  });

  test('chooses A for equal prices', async () => {
    const result = await runWith(
      [hotel('Supplier A', 90)],
      [hotel('Supplier B', 90)]
    );
    expect(result.bestHotel?.supplier).toBe('Supplier A');
  });

  test('uses B when A fails', async () => {
    const result = await runWith(
      new Error('A failed'),
      [hotel('Supplier B', 90)]
    );
    expect(result.bestHotel?.supplier).toBe('Supplier B');
  });

  test('uses A when B fails', async () => {
    const result = await runWith(
      [hotel('Supplier A', 90)],
      new Error('B failed')
    );
    expect(result.bestHotel?.supplier).toBe('Supplier A');
  });

  test('returns an error message when both suppliers fail', async () => {
    const result = await runWith(
      new Error('A failed'),
      new Error('B failed')
    );
  
    expect(result.message).toBe('Both suppliers failed. Please try again.');
    expect(result.hotels).toHaveLength(0);
    expect(result.bestHotel).toBeNull();
  });

  test('returns no hotels when both are empty', async () => {
    const result = await runWith([], []);
    expect(result.message).toBe('No hotels found.');
  });

  test('uses the available supplier when the other is empty', async () => {
    const result = await runWith(
      [],
      [hotel('Supplier B', 90)]
    );
    expect(result.bestHotel?.supplier).toBe('Supplier B');
  });
});
