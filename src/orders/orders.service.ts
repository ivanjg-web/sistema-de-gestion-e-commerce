import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  InventoryMovementType,
  OrderSource,
  OrderStatus,
  PaymentStatus,
  Prisma,
  UserRole,
} from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CheckoutDto } from './dto/checkout.dto.js';
import { CreateSocialOrderDto } from './dto/create-social-order.dto.js';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto.js';

const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: [OrderStatus.PAID, OrderStatus.CANCELLED],
  PAID: [OrderStatus.IN_TRANSIT, OrderStatus.CANCELLED],
  IN_TRANSIT: [OrderStatus.DELIVERED],
  DELIVERED: [],
  CANCELLED: [],
};

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.order.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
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
  }

  async findOne(id: number) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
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

    if (!order) {
      throw new NotFoundException('Pedido no encontrado');
    }

    return order;
  }

  async findMyOrders(userId: number) {
    return this.prisma.order.findMany({
      where: { userId },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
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
  }

  async findMyOrder(userId: number, orderId: number) {
    const order = await this.prisma.order.findFirst({
      where: {
        id: orderId,
        userId,
      },
      include: {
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

    if (!order) {
      throw new NotFoundException('Pedido no encontrado');
    }

    return order;
  }

  async createSocialOrder(createdById: number, dto: CreateSocialOrderDto) {
    return this.prisma.$transaction(
      async (tx) => {
        const customer = await tx.user.findUnique({
          where: { id: dto.customerId },
          select: {
            id: true,
            role: true,
            isActive: true,
          },
        });

        if (
          !customer ||
          !customer.isActive ||
          customer.role !== UserRole.CLIENTE_WEB
        ) {
          throw new NotFoundException(
            'No se encontró un cliente web activo con ese ID',
          );
        }

        const productIds = dto.items.map((item) => item.productId);

        if (new Set(productIds).size !== productIds.length) {
          throw new BadRequestException(
            'No se puede repetir un producto en el pedido',
          );
        }

        const products = await tx.product.findMany({
          where: {
            id: { in: productIds },
          },
        });

        if (products.length !== productIds.length) {
          throw new NotFoundException('Uno o más productos no existen');
        }

        let total = new Prisma.Decimal(0);

        const orderDetails = dto.items.map((item) => {
          const product = products.find(
            (current) => current.id === item.productId,
          );

          if (!product || !product.isActive) {
            throw new ConflictException(
              `El producto ${item.productId} no está disponible`,
            );
          }

          if (product.stock < item.quantity) {
            throw new ConflictException(
              `Stock insuficiente para ${product.name}`,
            );
          }

          const unitPrice = new Prisma.Decimal(product.salePrice.toString());
          const subtotal = unitPrice.mul(item.quantity);

          total = total.add(subtotal);

          return {
            productId: product.id,
            quantity: item.quantity,
            unitPrice,
            subtotal,
            previousStock: product.stock,
          };
        });

        for (const item of orderDetails) {
          const stockUpdate = await tx.product.updateMany({
            where: {
              id: item.productId,
              isActive: true,
              stock: { gte: item.quantity },
            },
            data: {
              stock: { decrement: item.quantity },
            },
          });

          if (stockUpdate.count !== 1) {
            throw new ConflictException(
              'El inventario cambió. No hay existencias suficientes para completar el pedido.',
            );
          }
        }

        const order = await tx.order.create({
          data: {
            userId: customer.id,
            createdById,
            status: OrderStatus.PENDING,
            source: OrderSource.SOCIAL_MEDIA,
            deliveryMethod: dto.deliveryMethod,
            shippingAddress: dto.shippingAddress,
            city: dto.city,
            deliveryReference: dto.deliveryReference,
            total,
            paymentMethod: dto.paymentMethod,
            paymentStatus: PaymentStatus.PENDING,
            details: {
              create: orderDetails.map((item) => ({
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                subtotal: item.subtotal,
              })),
            },
          },
        });

        for (const item of orderDetails) {
          await tx.inventoryMovement.create({
            data: {
              productId: item.productId,
              userId: createdById,
              type: InventoryMovementType.SALE,
              quantity: item.quantity,
              previousStock: item.previousStock,
              newStock: item.previousStock - item.quantity,
              reason: `Pedido de redes sociales #${order.id}`,
            },
          });
        }

        return tx.order.findUniqueOrThrow({
          where: { id: order.id },
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
                phone: true,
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
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );
  }

  async checkout(userId: number, checkoutDto: CheckoutDto) {
    return this.prisma.$transaction(
      async (tx) => {
        const cart = await tx.cart.findUnique({
          where: { userId },
          include: {
            details: {
              include: {
                product: true,
              },
            },
          },
        });

        if (!cart || cart.details.length === 0) {
          throw new BadRequestException('El carrito está vacío');
        }

        let total = new Prisma.Decimal(0);

        const orderDetails = cart.details.map((item) => {
          const product = item.product;

          if (!product.isActive) {
            throw new ConflictException(
              `El producto ${product.name} ya no está disponible`,
            );
          }

          if (product.stock < item.quantity) {
            throw new ConflictException(
              `Stock insuficiente para el producto ${product.name}`,
            );
          }

          const unitPrice = new Prisma.Decimal(product.salePrice.toString());

          const subtotal = unitPrice.mul(item.quantity);

          total = total.add(subtotal);

          return {
            productId: product.id,
            quantity: item.quantity,
            unitPrice,
            subtotal,
            previousStock: product.stock,
          };
        });

        const order = await tx.order.create({
          data: {
            userId,
            status: OrderStatus.PENDING,
            source: OrderSource.WEB,
            deliveryMethod: checkoutDto.deliveryMethod,
            shippingAddress: checkoutDto.shippingAddress,
            city: checkoutDto.city,
            deliveryReference: checkoutDto.deliveryReference,
            total,
            paymentMethod: checkoutDto.paymentMethod,
            paymentStatus: PaymentStatus.PENDING,
            details: {
              create: orderDetails.map((item) => ({
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                subtotal: item.subtotal,
              })),
            },
          },
          include: {
            details: true,
          },
        });

        for (const item of orderDetails) {
          const stockUpdate = await tx.product.updateMany({
            where: {
              id: item.productId,
              isActive: true,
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

          if (stockUpdate.count !== 1) {
            throw new ConflictException(
              'El inventario cambió. No hay existencias suficientes para completar la compra.',
            );
          }

          await tx.inventoryMovement.create({
            data: {
              productId: item.productId,
              userId,
              type: InventoryMovementType.SALE,
              quantity: item.quantity,
              previousStock: item.previousStock,
              newStock: item.previousStock - item.quantity,
              reason: `Pedido web #${order.id}`,
            },
          });
        }

        await tx.cartDetail.deleteMany({
          where: {
            cartId: cart.id,
          },
        });

        return order;
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );
  }
  async updateStatus(id: number, dto: UpdateOrderStatusDto) {
    return this.prisma.$transaction(
      async (tx) => {
        const order = await tx.order.findUnique({
          where: { id },
          select: {
            id: true,
            status: true,
          },
        });

        if (!order) {
          throw new NotFoundException('Pedido no encontrado');
        }

        const allowedStatuses = ALLOWED_ORDER_TRANSITIONS[order.status];

        if (!allowedStatuses.includes(dto.status)) {
          throw new BadRequestException(
            `No se puede cambiar el pedido de ${order.status} a ${dto.status}`,
          );
        }

        return tx.order.update({
          where: { id },
          data: {
            status: dto.status,
            ...(dto.status === OrderStatus.PAID
              ? { paymentStatus: PaymentStatus.PAID }
              : {}),
          },
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
                phone: true,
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
      },
      {
        isolationLevel: 'Serializable',
      },
    );
  }
}
