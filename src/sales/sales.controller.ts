import {
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
  Get,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiOkResponse,
  ApiParam,
} from '@nestjs/swagger';
import { Request } from 'express';
import { UserRole } from '../../generated/prisma/enums.js';
import { AuthenticatedUser } from '../auth/auth.service.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { CreateSaleDto } from './dto/create-sale.dto.js';
import { SalesService } from './sales.service.js';

type AuthenticatedRequest = Request & {
  user: AuthenticatedUser;
};

@Controller('sales')
@ApiTags('Ventas')
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CAJERO, UserRole.VENDEDOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Registrar una venta en el POS' })
  @ApiCreatedResponse({
    description: 'Venta registrada correctamente',
  })
  @ApiUnauthorizedResponse({
    description: 'Usuario no autenticado',
  })
  @ApiForbiddenResponse({
    description: 'El usuario no tiene permisos para registrar ventas',
  })
  @ApiNotFoundResponse({
    description: 'Sesión de caja o producto no encontrado',
  })
  @ApiConflictResponse({
    description: 'Sesión de caja cerrada o inventario insuficiente',
  })
  async create(
    @Body() dto: CreateSaleDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.salesService.create(dto, request.user.id);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CAJERO)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Consultar todas las ventas' })
  @ApiOkResponse({ description: 'Listado de ventas' })
  @ApiUnauthorizedResponse({ description: 'Usuario no autenticado' })
  @ApiForbiddenResponse({ description: 'Permisos insuficientes' })
  findAll() {
    return this.salesService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CAJERO, UserRole.VENDEDOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Consultar una venta por ID' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ description: 'Venta encontrada' })
  @ApiUnauthorizedResponse({ description: 'Usuario no autenticado' })
  @ApiForbiddenResponse({ description: 'Permisos insuficientes' })
  @ApiNotFoundResponse({ description: 'Venta no encontrada' })
  findById(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    const sellerId =
      request.user.role === UserRole.VENDEDOR ? request.user.id : undefined;

    return this.salesService.findById(id, sellerId);
  }
}
