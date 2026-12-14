import {
  Body,
  Controller,
  Get,
  Post,
  Patch,
  Req,
  UseGuards,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiBadRequestResponse,
  ApiForbiddenResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiOkResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import { Request } from 'express';
import { UserRole } from '../../generated/prisma/client.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CheckoutDto } from './dto/checkout.dto.js';
import { OrdersService } from './orders.service.js';
import { CreateSocialOrderDto } from './dto/create-social-order.dto.js';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto.js';

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
  };
}

@ApiTags('Órdenes')
@ApiBearerAuth()
@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.CLIENTE_WEB)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.CAJERO)
  @ApiOperation({ summary: 'Consultar todos los pedidos' })
  @ApiOkResponse({ description: 'Listado de pedidos obtenido correctamente' })
  @ApiUnauthorizedResponse({ description: 'No autenticado' })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para consultar los pedidos',
  })
  findAll() {
    return this.ordersService.findAll();
  }

  @Get('my-orders')
  @Roles(UserRole.CLIENTE_WEB)
  @ApiOperation({ summary: 'Consultar mis pedidos' })
  @ApiOkResponse({ description: 'Pedidos del cliente obtenidos correctamente' })
  @ApiUnauthorizedResponse({ description: 'No autenticado' })
  @ApiForbiddenResponse({ description: 'Acceso restringido a clientes web' })
  findMyOrders(@Req() request: AuthenticatedRequest) {
    return this.ordersService.findMyOrders(request.user.id);
  }

  @Get('my-orders/:id')
  @Roles(UserRole.CLIENTE_WEB)
  @ApiOperation({ summary: 'Consultar uno de mis pedidos' })
  @ApiOkResponse({ description: 'Pedido encontrado correctamente' })
  @ApiNotFoundResponse({ description: 'Pedido no encontrado' })
  @ApiUnauthorizedResponse({ description: 'No autenticado' })
  @ApiForbiddenResponse({ description: 'Acceso restringido a clientes web' })
  findMyOrder(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.ordersService.findMyOrder(request.user.id, id);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.CAJERO)
  @ApiOperation({ summary: 'Consultar un pedido por su ID' })
  @ApiOkResponse({ description: 'Pedido encontrado correctamente' })
  @ApiNotFoundResponse({ description: 'Pedido no encontrado' })
  @ApiUnauthorizedResponse({ description: 'No autenticado' })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para consultar el pedido',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.ordersService.findOne(id);
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN, UserRole.CAJERO)
  @ApiOperation({ summary: 'Actualizar el estado de un pedido' })
  @ApiOkResponse({ description: 'Estado del pedido actualizado correctamente' })
  @ApiBadRequestResponse({ description: 'Transición de estado no permitida' })
  @ApiNotFoundResponse({ description: 'Pedido no encontrado' })
  @ApiUnauthorizedResponse({ description: 'No autenticado' })
  @ApiForbiddenResponse({
    description: 'No tiene permisos para actualizar pedidos',
  })
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateOrderStatusDto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateStatus(id, updateOrderStatusDto);
  }

  @Post()
  @Roles(UserRole.ADMIN, UserRole.CAJERO)
  @ApiOperation({
    summary: 'Registrar un pedido proveniente de redes sociales',
  })
  @ApiCreatedResponse({ description: 'Pedido registrado correctamente' })
  @ApiBadRequestResponse({ description: 'Datos del pedido inválidos' })
  @ApiNotFoundResponse({ description: 'Cliente o producto no encontrado' })
  @ApiConflictResponse({
    description: 'Producto inactivo o inventario insuficiente',
  })
  @ApiUnauthorizedResponse({ description: 'No autenticado' })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para registrar pedidos',
  })
  createSocialOrder(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateSocialOrderDto,
  ) {
    return this.ordersService.createSocialOrder(request.user.id, dto);
  }
  @Post('checkout')
  @ApiOperation({ summary: 'Confirmar pedido del carrito' })
  @ApiCreatedResponse({ description: 'Pedido creado correctamente' })
  @ApiBadRequestResponse({
    description: 'El carrito está vacío o los datos son inválidos',
  })
  @ApiUnauthorizedResponse({ description: 'No autenticado' })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para realizar esta operación',
  })
  @ApiConflictResponse({
    description: 'Producto inactivo o inventario insuficiente',
  })
  checkout(
    @Req() request: AuthenticatedRequest,
    @Body() checkoutDto: CheckoutDto,
  ) {
    return this.ordersService.checkout(request.user.id, checkoutDto);
  }
}
