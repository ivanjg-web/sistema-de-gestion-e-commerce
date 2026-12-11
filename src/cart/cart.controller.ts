import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
} from '@nestjs/swagger';

import { Request } from 'express';

import { UserRole } from '../../generated/prisma/enums.js';
import { AuthenticatedUser } from '../auth/auth.service.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';

import { AddCartItemDto } from './dto/add-cart-item.dto.js';
import { UpdateCartItemDto } from './dto/update-cart-item.dto.js';
import { CartService } from './cart.service.js';

type AuthenticatedRequest = Request & {
  user: AuthenticatedUser;
};

@ApiTags('Carrito')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.CLIENTE_WEB)
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  @ApiOperation({ summary: 'Consultar el carrito del cliente' })
  @ApiOkResponse({ description: 'Carrito consultado correctamente' })
  @ApiUnauthorizedResponse({ description: 'Usuario no autenticado' })
  @ApiForbiddenResponse({ description: 'Permisos insuficientes' })
  findMyCart(@Req() request: AuthenticatedRequest) {
    return this.cartService.findMyCart(request.user.id);
  }

  @Post('items')
  @ApiOperation({ summary: 'Agregar un producto al carrito' })
  @ApiCreatedResponse({ description: 'Producto agregado correctamente' })
  @ApiNotFoundResponse({ description: 'Producto no encontrado o inactivo' })
  @ApiUnauthorizedResponse({ description: 'Usuario no autenticado' })
  @ApiForbiddenResponse({ description: 'Permisos insuficientes' })
  addItem(@Body() dto: AddCartItemDto, @Req() request: AuthenticatedRequest) {
    return this.cartService.addItem(request.user.id, dto);
  }

  @Patch('items/:productId')
  @ApiOperation({ summary: 'Actualizar cantidad de un producto del carrito' })
  @ApiOkResponse({ description: 'Cantidad actualizada correctamente' })
  @ApiNotFoundResponse({ description: 'Carrito o producto no encontrado' })
  @ApiUnauthorizedResponse({ description: 'Usuario no autenticado' })
  @ApiForbiddenResponse({ description: 'Permisos insuficientes' })
  updateItem(
    @Param('productId', ParseIntPipe) productId: number,
    @Body() dto: UpdateCartItemDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.cartService.updateItem(request.user.id, productId, dto);
  }

  @Delete('items/:productId')
  @ApiOperation({ summary: 'Eliminar un producto del carrito' })
  @ApiOkResponse({ description: 'Producto eliminado correctamente' })
  @ApiNotFoundResponse({ description: 'Carrito o producto no encontrado' })
  @ApiUnauthorizedResponse({ description: 'Usuario no autenticado' })
  @ApiForbiddenResponse({ description: 'Permisos insuficientes' })
  removeItem(
    @Param('productId', ParseIntPipe) productId: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.cartService.removeItem(request.user.id, productId);
  }
}
