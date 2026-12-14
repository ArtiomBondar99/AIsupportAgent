import { Module } from '@nestjs/common';
import { AiController } from './ai.controller.js';
import { AiService } from './ai.service.js';
import { OrdersModule } from '../orders/orders.module.js';
import { ShippingModule } from '../shipping/shipping.module.js';
import { ToolExecutorService } from './tool-executor/tool-executor.service.js';
import { ConversationMemoryService } from './conversation-memory/conversation-memory.service.js';

@Module({
  imports: [OrdersModule, ShippingModule],
  controllers: [AiController],
  providers: [AiService, ToolExecutorService, ConversationMemoryService],
})
export class AiModule { }
