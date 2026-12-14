import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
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
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiConflictResponse,
} from '@nestjs/swagger';
import { Request } from 'express';
import { UserRole } from '../../generated/prisma/enums.js';
import { AuthenticatedUser } from '../auth/auth.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { FindProductsDto } from './dto/find-products.dto.js';
import { ProductsService } from './products.service.js';

type AuthenticatedRequest = Request & {
  user?: AuthenticatedUser;
};

type ProductWithCategory = Awaited<ReturnType<ProductsService['findOne']>>;

@ApiTags('Productos')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  private formatProduct(product: ProductWithCategory, role: UserRole) {
    if (role === UserRole.ADMIN) {
      return product;
    }

    const { costPrice, ...staffProduct } = product;

    if (role === UserRole.CAJERO || role === UserRole.VENDEDOR) {
      return staffProduct;
    }

    return {
      id: product.id,
      name: product.name,
      description: product.description,
      salePrice: product.salePrice,
      category: product.category,
    };
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Consultar el catálogo de productos' })
  @ApiOkResponse({ description: 'Listado de productos obtenido correctamente' })
  @ApiBadRequestResponse({
    description: 'Parámetros de búsqueda inválidos',
  })
  async findAll(
    @Query() filters: FindProductsDto,
    @Req() request: AuthenticatedRequest,
  ) {
    const role = request.user?.role ?? UserRole.CLIENTE_WEB;
    const publicCatalog = role === UserRole.CLIENTE_WEB;

    const products = await this.productsService.findAll(filters, publicCatalog);

    return products.map((product) => this.formatProduct(product, role));
  }

  @Get(':id')
  @ApiBearerAuth()
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Consultar un producto por su ID' })
  @ApiOkResponse({ description: 'Producto obtenido correctamente' })
  @ApiNotFoundResponse({ description: 'Producto no encontrado' })
  @ApiBadRequestResponse({
    description: 'El ID del producto debe ser un número entero',
  })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    const product = await this.productsService.findOne(id);
    const role = request.user?.role ?? UserRole.CLIENTE_WEB;

    return this.formatProduct(product, role);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Registrar un producto' })
  @ApiCreatedResponse({ description: 'Producto creado correctamente' })
  @ApiBadRequestResponse({
    description: 'Los datos del producto son inválidos',
  })
  @ApiUnauthorizedResponse({
    description: 'No autenticado',
  })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para registrar productos',
  })
  @ApiNotFoundResponse({
    description: 'La categoría no existe o está inactiva',
  })
  @ApiConflictResponse({
    description: 'Ya existe un producto con ese SKU',
  })
  async create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Actualizar un producto' })
  @ApiOkResponse({ description: 'Producto actualizado correctamente' })
  @ApiNotFoundResponse({ description: 'Producto o categoría no encontrados' })
  @ApiBadRequestResponse({
    description: 'El ID o los datos del producto son inválidos',
  })
  @ApiUnauthorizedResponse({
    description: 'No autenticado',
  })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para actualizar productos',
  })
  @ApiConflictResponse({
    description: 'Ya existe un producto con ese SKU',
  })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
  ) {
    return this.productsService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Desactivar un producto' })
  @ApiOkResponse({ description: 'Producto desactivado correctamente' })
  @ApiNotFoundResponse({ description: 'Producto no encontrado' })
  @ApiBadRequestResponse({
    description: 'El ID del producto debe ser un número entero',
  })
  @ApiUnauthorizedResponse({
    description: 'No autenticado',
  })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para desactivar productos',
  })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.remove(id);
  }
}
