import { Injectable, Logger } from '@nestjs/common';

import { OrdersService } from '../../orders/orders.service.js';
import { ShippingService } from '../../shipping/shipping.service.js';

@Injectable()
export class ToolExecutorService {
  private readonly logger = new Logger(ToolExecutorService.name);

  constructor(
    private readonly ordersService: OrdersService,
    private readonly shippingService: ShippingService,
  ) {}

  execute(toolName: string, rawArguments: string): unknown {
    const args: unknown = JSON.parse(rawArguments);

    if (
      typeof args !== 'object' ||
      args === null ||
      !('orderId' in args) ||
      typeof args.orderId !== 'string' ||
      args.orderId.trim() === ''
    ) {
      throw new Error('Invalid orderId');
    }

    const orderId = args.orderId.trim();

    this.logger.log(`Executing tool: ${toolName}`);

    switch (toolName) {
      case 'get_order':
        return this.ordersService.findOne(orderId);

      case 'get_shipping':
        return this.shippingService.findByOrderId(orderId);

      default:
        throw new Error(`Unknown tool: ${toolName}`);
    }
  }
}
