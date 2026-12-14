import { describe, it, expect, vi } from 'vitest';

import { ToolExecutorService } from './tool-executor.service.js';
import { ToolExecutionError } from './tool-execution.error.js';
import { OrdersService } from '../../orders/orders.service.js';
import { ShippingService } from '../../shipping/shipping.service.js';
import { SearchService } from '../../knowledge/search/search.service.js';

function createExecutor(
  overrides: {
    ordersService?: object;
    shippingService?: object;
    searchService?: object;
  } = {},
) {
  return new ToolExecutorService(
    (overrides.ordersService ?? { findOne: vi.fn() }) as OrdersService,
    (overrides.shippingService ?? {
      findByOrderId: vi.fn(),
    }) as ShippingService,
    (overrides.searchService ?? { search: vi.fn() }) as SearchService,
  );
}

describe('ToolExecutorService', () => {
  it('should return order 123', async () => {
    const ordersService = {
      findOne: vi.fn().mockReturnValue({
        id: '123',
        status: 'SHIPPED',
      }),
    };

    const executor = createExecutor({ ordersService });

    const result = await executor.execute(
      'get_order',
      JSON.stringify({ orderId: '123' }),
    );

    expect(result).toEqual({
      id: '123',
      status: 'SHIPPED',
    });

    expect(ordersService.findOne).toHaveBeenCalledWith('123');
  });

  it('should reject missing orderId', async () => {
    const ordersService = { findOne: vi.fn() };
    const executor = createExecutor({ ordersService });

    await expect(executor.execute('get_order', '{}')).rejects.toThrow(
      'Invalid orderId',
    );
    expect(ordersService.findOne).not.toHaveBeenCalled();
  });

  it('should reject malformed JSON arguments', async () => {
    const executor = createExecutor();

    await expect(
      executor.execute('get_order', '{not json'),
    ).rejects.toMatchObject({
      code: 'INVALID_ARGUMENTS',
      message: 'Malformed JSON arguments',
    });
  });

  it('should reject unknown tool', async () => {
    const executor = createExecutor();

    const promise = executor.execute(
      'delete_order',
      JSON.stringify({ orderId: '123' }),
    );

    await expect(promise).rejects.toBeInstanceOf(ToolExecutionError);
    await expect(promise).rejects.toMatchObject({
      code: 'UNKNOWN_TOOL',
      message: 'Unknown tool: delete_order',
    });
  });

  it('should propagate order not found error', async () => {
    const ordersService = {
      findOne: vi.fn().mockImplementation(() => {
        throw new Error('Order not found');
      }),
    };

    const executor = createExecutor({ ordersService });

    await expect(
      executor.execute('get_order', JSON.stringify({ orderId: '999' })),
    ).rejects.toThrow('Order not found');
  });

  it('should search the knowledge base with a trimmed query', async () => {
    const results = [
      { content: 'Returns within 30 days', source: 'store-policy.txt', score: 0.8 },
    ];
    const searchService = { search: vi.fn().mockResolvedValue(results) };
    const executor = createExecutor({ searchService });

    const result = await executor.execute(
      'search_knowledge_base',
      JSON.stringify({ query: '  return policy  ' }),
    );

    expect(result).toEqual(results);
    expect(searchService.search).toHaveBeenCalledWith('return policy', 3);
  });

  it('should reject an empty search query', async () => {
    const searchService = { search: vi.fn() };
    const executor = createExecutor({ searchService });

    await expect(
      executor.execute('search_knowledge_base', JSON.stringify({ query: '  ' })),
    ).rejects.toThrow('Invalid search query');
    expect(searchService.search).not.toHaveBeenCalled();
  });
});
