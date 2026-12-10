import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiOperation,
} from '@nestjs/swagger';
import { UserRole } from '../../generated/prisma/enums.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CategoriesService } from './categories.service.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
import { CategoryResponseDto } from './dto/category-response.dto.js';

@ApiTags('Categorías')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @ApiOperation({
    summary: 'Listar categorías',
    description:
      'Obtiene todas las categorías activas del sistema. Es un endpoint público y no requiere autenticación.',
  })
  @Get()
  @ApiOkResponse({
    description: 'Categorías activas obtenidas correctamente',
    type: CategoryResponseDto,
    isArray: true,
  })
  findAll() {
    return this.categoriesService.findAll();
  }

  @ApiOperation({
    summary: 'Consultar una categoría',
    description:
      'Obtiene los datos de una categoría activa mediante su identificador. Si no existe o está desactivada, devuelve 404.',
  })
  @Get(':id')
  @ApiOkResponse({
    description: 'Categoría obtenida correctamente',
    type: CategoryResponseDto,
  })
  @ApiBadRequestResponse({ description: 'El identificador no es válido' })
  @ApiNotFoundResponse({ description: 'Categoría no encontrada' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.categoriesService.findOne(id);
  }

  @ApiOperation({
    summary: 'Crear categoría',
    description:
      'Registra una nueva categoría para organizar los productos del catálogo. Requiere autenticación y permisos de ADMIN.',
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post()
  @ApiBearerAuth()
  @ApiCreatedResponse({
    description: 'Categoría creada correctamente',
    type: CategoryResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Los datos enviados no son válidos' })
  @ApiConflictResponse({
    description: 'Ya existe una categoría con ese nombre',
  })
  @ApiUnauthorizedResponse({ description: 'No has iniciado sesión' })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para esta operación',
  })
  create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoriesService.create(createCategoryDto);
  }

  @ApiOperation({
    summary: 'Actualizar categoría',
    description:
      'Modifica el nombre o la descripción de una categoría existente. Permite actualizar únicamente los campos enviados. Requiere permisos de ADMIN.',
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch(':id')
  @ApiBearerAuth()
  @ApiOkResponse({
    description: 'Categoría actualizada correctamente',
    type: CategoryResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'El identificador o los datos no son válidos',
  })
  @ApiNotFoundResponse({ description: 'Categoría no encontrada' })
  @ApiConflictResponse({
    description: 'Ya existe otra categoría con ese nombre',
  })
  @ApiUnauthorizedResponse({ description: 'No has iniciado sesión' })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para esta operación',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.categoriesService.update(id, updateCategoryDto);
  }

  @ApiOperation({
    summary: 'Desactivar categoría',
    description:
      'Desactiva una categoría mediante eliminación lógica. No elimina físicamente el registro de la base de datos. Requiere permisos de ADMIN.',
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Delete(':id')
  @ApiBearerAuth()
  @ApiOkResponse({
    description: 'Categoría desactivada correctamente',
    type: CategoryResponseDto,
  })
  @ApiBadRequestResponse({ description: 'El identificador no es válido' })
  @ApiNotFoundResponse({ description: 'Categoría no encontrada' })
  @ApiUnauthorizedResponse({ description: 'No has iniciado sesión' })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para esta operación',
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.categoriesService.remove(id);
  }
}
