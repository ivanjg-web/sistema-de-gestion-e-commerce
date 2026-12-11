import { Body, Controller, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { OrdersService } from './orders.service.js';

interface MockPayWebhookBody {
  event: 'payment.succeeded' | 'payment.failed';
  id: string;
  metadata: {
    order_id: string;
  };
}

@ApiTags('MockPay')
@Controller('orders')
export class MockPayWebhookController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post('mockpay/webhook')
  @ApiOperation({ summary: 'Recibir notificación de pago de MockPay' })
  @ApiOkResponse({ description: 'Notificación procesada correctamente' })
  @ApiBadRequestResponse({ description: 'Datos de notificación inválidos' })
  @ApiNotFoundResponse({ description: 'Pedido o transacción no encontrados' })
  handleWebhook(@Body() data: MockPayWebhookBody) {
    return this.ordersService.handleMockPayWebhook(data);
  }
}
