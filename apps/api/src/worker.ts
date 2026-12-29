import { NativeConnection, Worker } from '@temporalio/worker';
import * as activities from './activities';

async function main() {
  const address = process.env.TEMPORAL_ADDRESS ?? 'localhost:7233';
  const connection = await NativeConnection.connect({ address });
  const worker = await Worker.create({
    connection,
    taskQueue: 'hotel-search',
    workflowsPath: require.resolve('./workflows'),
    activities
  });
  console.log(`Temporal worker ready at ${address}`);
  await worker.run();
}
main().catch(error => { console.error(error); process.exit(1); });
