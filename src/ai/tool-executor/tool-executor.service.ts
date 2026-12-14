import { Injectable, Logger } from '@nestjs/common';
import { OrdersService } from '../../orders/orders.service.js';
import { ShippingService } from '../../shipping/shipping.service.js';
import { SearchService } from '../../knowledge/search/search.service.js';
import { ToolExecutionError } from './tool-execution.error.js';

@Injectable()
export class ToolExecutorService {
  private readonly logger = new Logger(ToolExecutorService.name);

  constructor(
    private readonly ordersService: OrdersService,
    private readonly shippingService: ShippingService,
    private readonly searchService: SearchService,
  ) { }

  async execute(toolName: string, rawArguments: string): Promise<unknown> {
    let args: unknown;

    try {
      args = JSON.parse(rawArguments);
    } catch {
      throw new ToolExecutionError(
        'INVALID_ARGUMENTS',
        'Malformed JSON arguments',
      );
    }

    if (typeof args !== 'object' || args === null) {
      throw new ToolExecutionError(
        'INVALID_ARGUMENTS',
        'Arguments must be an object',
      );
    }

    switch (toolName) {
      case 'get_order':
      case 'get_shipping': {
        if (
          !('orderId' in args) ||
          typeof args.orderId !== 'string' ||
          !args.orderId.trim()
        ) {
          throw new ToolExecutionError('INVALID_ARGUMENTS', 'Invalid orderId');
        }

        const orderId = args.orderId.trim();

        this.logger.log(`Executing ${toolName}`);

        if (toolName === 'get_order') {
          return this.ordersService.findOne(orderId);
        }

        return this.shippingService.findByOrderId(orderId);
      }

      case 'search_knowledge_base': {
        if (
          !('query' in args) ||
          typeof args.query !== 'string' ||
          !args.query.trim()
        ) {
          throw new ToolExecutionError(
            'INVALID_ARGUMENTS',
            'Invalid search query',
          );
        }

        this.logger.log('Executing search_knowledge_base');

        return await this.searchService.search(args.query.trim(), 3);
      }

      default:
        throw new ToolExecutionError(
          'UNKNOWN_TOOL',
          `Unknown tool: ${toolName}`,
        );
    }
  }
}
