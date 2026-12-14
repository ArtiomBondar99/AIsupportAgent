import { describe, it, expect, vi } from 'vitest';

import { ToolExecutorService } from './tool-executor.service.js';
import { OrdersService } from '../../orders/orders.service.js';
import { ShippingService } from '../../shipping/shipping.service.js';

describe('ToolExecutorService', () => {
  it('should return order 123', () => {
    const ordersService = {
      findOne: vi.fn().mockReturnValue({
        id: '123',
        status: 'SHIPPED',
      }),
    };

    const shippingService = {
      findByOrderId: vi.fn(),
    };

    const executor = new ToolExecutorService(
      ordersService as unknown as OrdersService,
      shippingService as unknown as ShippingService,
    );

    const result = executor.execute(
      'get_order',
      JSON.stringify({ orderId: '123' }),
    );

    expect(result).toEqual({
      id: '123',
      status: 'SHIPPED',
    });

    expect(ordersService.findOne).toHaveBeenCalledWith('123');
  });

  it('should reject missing orderId', () => {
    const executor = new ToolExecutorService(
      { findOne: vi.fn() } as unknown as OrdersService,
      { findByOrderId: vi.fn() } as unknown as ShippingService,
    );

    expect(() => executor.execute('get_order', '{}')).toThrow(
      'Invalid orderId',
    );
  });

  it('should reject unknown tool', () => {
    const executor = new ToolExecutorService(
      { findOne: vi.fn() } as unknown as OrdersService,
      { findByOrderId: vi.fn() } as unknown as ShippingService,
    );

    expect(() =>
      executor.execute('delete_order', JSON.stringify({ orderId: '123' })),
    ).toThrow('Unknown tool: delete_order');
  });

  it('should propagate order not found error', () => {
    const ordersService = {
      findOne: vi.fn().mockImplementation(() => {
        throw new Error('Order not found');
      }),
    };

    const executor = new ToolExecutorService(
      ordersService as unknown as OrdersService,
      { findByOrderId: vi.fn() } as unknown as ShippingService,
    );

    expect(() =>
      executor.execute('get_order', JSON.stringify({ orderId: '999' })),
    ).toThrow('Order not found');
  });
});
