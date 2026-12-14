import { Module } from '@nestjs/common';
import { AiController } from './ai.controller.js';
import { AiService } from './ai.service.js';
import { ToolExecutorService } from './tool-executor/tool-executor.service.js';
import { ConversationMemoryService } from './conversation-memory/conversation-memory.service.js';

import { OrdersModule } from '../orders/orders.module.js';
import { ShippingModule } from '../shipping/shipping.module.js';
import { KnowledgeModule } from '../knowledge/knowledge.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports: [OrdersModule, ShippingModule, KnowledgeModule, PrismaModule],
  controllers: [AiController],
  providers: [AiService, ToolExecutorService, ConversationMemoryService],
})
export class AiModule { }
