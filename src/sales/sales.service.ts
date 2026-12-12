import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  CashSessionStatus,
  InventoryMovementType,
  PaymentStatus,
  Prisma,
} from '../../generated/prisma/client.js';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateSaleDto } from './dto/create-sale.dto.js';

@Injectable()
export class SalesService {
  constructor(private readonly prisma: PrismaService) {}

  async validateSaleData(dto: CreateSaleDto, client: Prisma.TransactionClient) {
    const cashSession = await client.cashSession.findUnique({
      where: { id: dto.cashSessionId },
      select: {
        id: true,
        status: true,
      },
    });

    if (!cashSession) {
      throw new NotFoundException('La sesión de caja no existe');
    }

    if (cashSession.status !== CashSessionStatus.OPEN) {
      throw new ConflictException('La sesión de caja no está abierta');
    }

    if (dto.customerId) {
      const customer = await client.user.findUnique({
        where: { id: dto.customerId },
        select: { id: true },
      });

      if (!customer) {
        throw new NotFoundException(
          'El comprador no está registrado o no existe',
        );
      }
    }
    const products = await client.product.findMany({
      where: {
        id: {
          in: dto.items.map((item) => item.productId),
        },
      },
      select: {
        id: true,
        salePrice: true,
        stock: true,
      },
    });

    if (products.length !== dto.items.length) {
      throw new NotFoundException('Uno o más productos no existen');
    }

    return { cashSession, products };
  }

  async create(dto: CreateSaleDto, sellerId: number) {
    return this.prisma.$transaction(async (tx) => {
      const { products } = await this.validateSaleData(dto, tx);

      const productMap = new Map(
        products.map((product) => [product.id, product]),
      );

      let total = new Prisma.Decimal(0);

      const details = dto.items.map((item) => {
        const product = productMap.get(item.productId);

        if (!product) {
          throw new NotFoundException(
            `El producto ${item.productId} no existe`,
          );
        }

        const unitPrice = product.salePrice;
        const subtotal = unitPrice.mul(item.quantity);

        total = total.plus(subtotal);

        return {
          productId: product.id,
          quantity: item.quantity,
          unitPrice,
          subtotal,
        };
      });

      const stockChanges: {
        productId: number;
        quantity: number;
        previousStock: number;
        newStock: number;
      }[] = [];

      for (const item of dto.items) {
        const product = productMap.get(item.productId);

        if (!product) {
          throw new NotFoundException(
            `El producto ${item.productId} no existe`,
          );
        }

        const result = await tx.product.updateMany({
          where: {
            id: item.productId,
            stock: {
              gte: item.quantity,
            },
          },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });

        if (result.count !== 1) {
          throw new ConflictException(
            `Stock insuficiente para el producto ${product.id}`,
          );
        }

        const updatedProduct = await tx.product.findUnique({
          where: { id: item.productId },
          select: { stock: true },
        });

        if (!updatedProduct) {
          throw new NotFoundException(`El producto ${product.id} ya no existe`);
        }

        stockChanges.push({
          productId: product.id,
          quantity: item.quantity,
          previousStock: updatedProduct.stock + item.quantity,
          newStock: updatedProduct.stock,
        });
      }

      const sale = await tx.sale.create({
        data: {
          sellerId,
          customerId: dto.customerId ?? null,
          cashSessionId: dto.cashSessionId,
          total,
          paymentMethod: dto.paymentMethod,
          paymentStatus: PaymentStatus.PAID,
          details: {
            create: details,
          },
        },
        include: {
          details: true,
        },
      });

      for (const change of stockChanges) {
        await tx.inventoryMovement.create({
          data: {
            productId: change.productId,
            userId: sellerId,
            type: InventoryMovementType.SALE,
            quantity: change.quantity,
            previousStock: change.previousStock,
            newStock: change.newStock,
            reason: `Venta POS #${sale.id}`,
          },
        });
      }
      return sale;
    });
  }

  async findAll() {
    const sales = await this.prisma.sale.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        seller: {
          select: {
            id: true,
            fullName: true,
          },
        },
        customer: {
          select: {
            id: true,
            fullName: true,
          },
        },
        details: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true,
              },
            },
          },
        },
      },
    });

    return sales;
  }

  async findById(id: number, sellerId?: number) {
    const sale = await this.prisma.sale.findFirst({
      where: {
        id,
        ...(sellerId !== undefined ? { sellerId } : {}),
      },
      include: {
        details: true,
      },
    });

    if (!sale) {
      throw new NotFoundException('Venta no encontrada');
    }

    return sale;
  }
}
