import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';
import { MockPayWebhookController } from './mockpay-webhook.controller.js';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [PrismaModule, HttpModule],
  controllers: [OrdersController, MockPayWebhookController],
  providers: [OrdersService],
})
export class OrdersModule {}
