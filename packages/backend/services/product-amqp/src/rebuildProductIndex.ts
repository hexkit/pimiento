import { ConsoleLogger } from '@inversifyjs/logger';
import { IndexedProductSynchronizationInputPort } from '@pimiento/backend-product-application';
import { type Container } from 'inversify';

import { buildProductIndexRebuildContainer } from './adapter/inversify/buildProductIndexRebuildContainer.js';

const LOGGER_CONTEXT: string = 'product-index-rebuild';

async function main(): Promise<void> {
  const logger: ConsoleLogger = new ConsoleLogger(LOGGER_CONTEXT);
  const container: Container = await buildProductIndexRebuildContainer();

  logger.info('Rebuilding the product index');

  try {
    await container.get(IndexedProductSynchronizationInputPort).rebuild();
  } finally {
    await container.unbindAllAsync();
  }

  logger.info('The product index is rebuilt');
}

await main();
