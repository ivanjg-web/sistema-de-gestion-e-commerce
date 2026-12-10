import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiOperation,
  ApiTags,
  ApiNotFoundResponse,
  ApiOkResponse,
} from '@nestjs/swagger';
import { Request } from 'express';
import { UserRole } from '../../generated/prisma/enums.js';
import { AuthenticatedUser } from '../auth/auth.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { OpenCashSessionDto } from './dto/open-cash-session.dto.js';
import { CashSessionsService } from './cash-sessions.service.js';
import { CloseCashSessionDto } from './dto/close-cash-session.dto.js';

type AuthenticatedRequest = Request & {
  user: AuthenticatedUser;
};

@ApiTags('Sesiones de caja')
@Controller('cash-sessions')
export class CashSessionsController {
  constructor(private readonly cashSessionsService: CashSessionsService) {}
  @Post('open')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CAJERO)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Abrir una sesión de caja' })
  @ApiCreatedResponse({ description: 'Sesión de caja abierta correctamente' })
  @ApiConflictResponse({
    description: 'El usuario ya tiene una sesión abierta',
  })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para abrir una caja',
  })
  async open(
    @Body() dto: OpenCashSessionDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.cashSessionsService.open(request.user.id, dto);
  }

  @Get('current')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CAJERO)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Consultar la sesión de caja abierta del usuario' })
  @ApiOkResponse({ description: 'Sesión de caja consultada correctamente' })
  @ApiNotFoundResponse({ description: 'No tienes una sesión de caja abierta' })
  async findMyOpenSession(@Req() request: AuthenticatedRequest) {
    return this.cashSessionsService.findMyOpenSession(request.user.id);
  }

  @Patch('close')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CAJERO)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cerrar la sesión de caja del usuario' })
  @ApiOkResponse({ description: 'Sesión de caja cerrada correctamente' })
  @ApiNotFoundResponse({ description: 'No tienes una sesión de caja abierta' })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para cerrar una caja',
  })
  async close(
    @Body() dto: CloseCashSessionDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.cashSessionsService.close(request.user.id, dto);
  }
}
