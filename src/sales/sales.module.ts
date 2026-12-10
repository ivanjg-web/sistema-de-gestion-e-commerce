import { Module } from '@nestjs/common';
import { SalesController } from './sales.controller.js';
import { SalesService } from './sales.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { CashSessionsModule } from '../cash-sessions/cash-sessions.module.js';

@Module({
  imports: [PrismaModule, AuthModule, CashSessionsModule],
  controllers: [SalesController],
  providers: [SalesService],
})
export class SalesModule {}
