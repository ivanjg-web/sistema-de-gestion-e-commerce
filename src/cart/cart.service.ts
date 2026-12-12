import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { AddCartItemDto } from './dto/add-cart-item.dto.js';
import { UpdateCartItemDto } from './dto/update-cart-item.dto.js';

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  async findMyCart(userId: number) {
    return this.prisma.cart.upsert({
      where: { userId },
      update: {},
      create: { userId },
      include: {
        details: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true,
                salePrice: true,
                stock: false,
                isActive: true,
              },
            },
          },
        },
      },
    });
  }

  async addItem(userId: number, dto: AddCartItemDto) {
    return this.prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: { id: dto.productId },
        select: {
          id: true,
          isActive: true,
          stock: true,
        },
      });

      if (!product || !product.isActive) {
        throw new NotFoundException('Producto no encontrado o inactivo');
      }

      const cart = await tx.cart.upsert({
        where: { userId },
        update: {},
        create: { userId },
      });

      const existingItem = await tx.cartDetail.findUnique({
        where: {
          cartId_productId: {
            cartId: cart.id,
            productId: dto.productId,
          },
        },
        select: {
          quantity: true,
        },
      });

      const totalQuantity = (existingItem?.quantity ?? 0) + dto.quantity;

      if (totalQuantity > product.stock) {
        throw new ConflictException(
          'No hay suficiente inventario para agregar esa cantidad al carrito',
        );
      }
      return tx.cartDetail.upsert({
        where: {
          cartId_productId: {
            cartId: cart.id,
            productId: dto.productId,
          },
        },
        create: {
          cartId: cart.id,
          productId: dto.productId,
          quantity: dto.quantity,
        },
        update: {
          quantity: {
            increment: dto.quantity,
          },
        },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              sku: true,
              salePrice: true,
              stock: false,
              isActive: true,
            },
          },
        },
      });
    });
  }
  async updateItem(userId: number, productId: number, dto: UpdateCartItemDto) {
    const cart = await this.prisma.cart.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!cart) {
      throw new NotFoundException('Carrito no encontrado');
    }

    const cartDetail = await this.prisma.cartDetail.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
    });

    if (!cartDetail) {
      throw new NotFoundException('El producto no está en el carrito');
    }

    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: {
        stock: true,
        isActive: true,
      },
    });

    if (!product || !product.isActive) {
      throw new NotFoundException('Producto no encontrado o inactivo');
    }

    if (dto.quantity > product.stock) {
      throw new ConflictException(
        'No hay suficiente inventario para actualizar la cantidad del carrito',
      );
    }
    return this.prisma.cartDetail.update({
      where: { id: cartDetail.id },
      data: {
        quantity: dto.quantity,
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true,
            salePrice: true,
            stock: false,
            isActive: true,
          },
        },
      },
    });
  }
  async removeItem(userId: number, productId: number) {
    const cart = await this.prisma.cart.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!cart) {
      throw new NotFoundException('Carrito no encontrado');
    }

    const cartDetail = await this.prisma.cartDetail.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
    });

    if (!cartDetail) {
      throw new NotFoundException('El producto no está en el carrito');
    }

    await this.prisma.cartDetail.delete({
      where: { id: cartDetail.id },
    });

    return {
      message: 'Producto eliminado del carrito correctamente',
    };
  }
}
