import { Module } from '@nestjs/common';
import { KnowledgeService } from './knowledge.service.js';
import { EmbeddingService } from './embedding/embedding.service.js';
import { SearchService } from './search/search.service.js';
import { KnowledgeController } from './knowledge.controller.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports: [PrismaModule],
  controllers: [KnowledgeController],
  providers: [
    KnowledgeService,
    EmbeddingService,
    SearchService,
  ],
  exports: [
    KnowledgeService,
    EmbeddingService,
    SearchService,
  ],
})
export class KnowledgeModule { }
