import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import { Request } from 'express';
import { UserRole } from '../../generated/prisma/client.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { AddressesService } from './addresses.service.js';
import { CreateAddressDto } from './dto/create-address.dto.js';
import { UpdateAddressDto } from './dto/update-address.dto.js';

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
    role: UserRole;
  };
}

@ApiTags('Direcciones')
@ApiBearerAuth()
@Controller('addresses')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.CLIENTE_WEB)
export class AddressesController {
  constructor(private readonly addressesService: AddressesService) {}

  @ApiOperation({ summary: 'Crear una dirección' })
  @ApiResponse({ status: 201, description: 'Dirección creada exitosamente' })
  @ApiBadRequestResponse({
    description: 'Los datos enviados para crear la dirección no son válidos',
  })
  @ApiUnauthorizedResponse({
    description: 'No has iniciado sesión',
  })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para esta operación',
  })
  @Post()
  async create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateAddressDto,
  ) {
    return {
      message: 'Dirección creada exitosamente',
      data: await this.addressesService.create(request.user.id, dto),
    };
  }

  @ApiOperation({ summary: 'Obtener las direcciones del cliente autenticado' })
  @ApiResponse({
    status: 200,
    description: 'Direcciones obtenidas exitosamente',
  })
  @ApiUnauthorizedResponse({
    description: 'No has iniciado sesión',
  })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para esta operación',
  })
  @Get()
  async findAll(@Req() request: AuthenticatedRequest) {
    return {
      message: 'Direcciones obtenidas exitosamente',
      data: await this.addressesService.findAll(request.user.id),
    };
  }

  @ApiOperation({ summary: 'Obtener una dirección por ID' })
  @ApiOkResponse({
    description: 'Dirección obtenida exitosamente',
  })
  @ApiBadRequestResponse({
    description: 'El identificador debe ser un número entero válido',
  })
  @ApiNotFoundResponse({
    description: 'La dirección no existe o no pertenece al usuario',
  })
  @ApiUnauthorizedResponse({
    description: 'No has iniciado sesión',
  })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para esta operación',
  })
  @Get(':id')
  async findOne(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return {
      message: 'Dirección obtenida exitosamente',
      data: await this.addressesService.findOne(request.user.id, id),
    };
  }

  @ApiOperation({ summary: 'Actualizar una dirección' })
  @ApiOkResponse({
    description: 'Dirección actualizada exitosamente',
  })
  @ApiBadRequestResponse({
    description: 'El identificador o los datos enviados no son válidos',
  })
  @ApiNotFoundResponse({
    description: 'La dirección no existe o no pertenece al usuario',
  })
  @ApiUnauthorizedResponse({
    description: 'No has iniciado sesión',
  })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para esta operación',
  })
  @Patch(':id')
  async update(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAddressDto,
  ) {
    return {
      message: 'Dirección actualizada exitosamente',
      data: await this.addressesService.update(request.user.id, id, dto),
    };
  }

  @ApiOperation({ summary: 'Eliminar una dirección' })
  @ApiOkResponse({
    description: 'Dirección eliminada exitosamente',
  })
  @ApiBadRequestResponse({
    description: 'El identificador debe ser un número entero válido',
  })
  @ApiNotFoundResponse({
    description: 'La dirección no existe o no pertenece al usuario',
  })
  @ApiUnauthorizedResponse({
    description: 'No has iniciado sesión',
  })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para esta operación',
  })
  @Delete(':id')
  async remove(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return {
      message: 'Dirección eliminada exitosamente',
      data: await this.addressesService.remove(request.user.id, id),
    };
  }
}
