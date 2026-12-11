import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { FindProductsDto } from './dto/find-products.dto.js';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateProductDto) {
    const category = await this.prisma.category.findFirst({
      where: {
        id: dto.categoryId,
        isActive: true,
      },
      select: { id: true },
    });

    if (!category) {
      throw new NotFoundException('La categoría no existe o está inactiva');
    }

    const existingProduct = await this.prisma.product.findUnique({
      where: { sku: dto.sku },
      select: { id: true },
    });

    if (existingProduct) {
      throw new ConflictException('Ya existe un producto con ese SKU');
    }

    return this.prisma.product.create({
      data: {
        name: dto.name,
        description: dto.description,
        sku: dto.sku,
        costPrice: dto.costPrice,
        salePrice: dto.salePrice,
        stock: dto.stock ?? 0,
        categoryId: dto.categoryId,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async findAll(filters: FindProductsDto, publicCatalog = false) {
    return this.prisma.product.findMany({
      where: {
        isActive: true,
        ...(publicCatalog && {
          stock: {
            gt: 0,
          },
        }),
        ...(filters.categoryId !== undefined && {
          categoryId: filters.categoryId,
        }),
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findFirst({
      where: {
        id,
        isActive: true,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }

    return product;
  }

  async update(id: number, dto: UpdateProductDto) {
    await this.findOne(id);

    if (dto.categoryId !== undefined) {
      const category = await this.prisma.category.findFirst({
        where: {
          id: dto.categoryId,
          isActive: true,
        },
        select: { id: true },
      });

      if (!category) {
        throw new NotFoundException('La categoría no existe o está inactiva');
      }
    }

    if (dto.sku !== undefined) {
      const existingProduct = await this.prisma.product.findUnique({
        where: { sku: dto.sku },
        select: { id: true },
      });

      if (existingProduct && existingProduct.id !== id) {
        throw new ConflictException('Ya existe un producto con ese SKU');
      }
    }

    return this.prisma.product.update({
      where: { id },
      data: dto,
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.product.update({
      where: { id },
      data: {
        isActive: false,
      },
    });
  }
}
