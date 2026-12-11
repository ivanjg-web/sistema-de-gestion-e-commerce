import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CashSessionStatus } from '../../generated/prisma/enums.js';
import { OpenCashSessionDto } from './dto/open-cash-session.dto.js';
import { CloseCashSessionDto } from './dto/close-cash-session.dto.js';
import {
  Prisma,
  PaymentMethod,
  PaymentStatus,
} from '../../generated/prisma/client.js';

@Injectable()
export class CashSessionsService {
  constructor(private readonly prisma: PrismaService) {}

  async open(openedById: number, dto: OpenCashSessionDto) {
    const existingSession = await this.prisma.cashSession.findFirst({
      where: {
        openedById,
        status: CashSessionStatus.OPEN,
      },
      select: {
        id: true,
      },
    });

    if (existingSession) {
      throw new ConflictException('Ya tienes una sesión de caja abierta');
    }

    return this.prisma.cashSession.create({
      data: {
        openedById,
        openingAmount: dto.openingAmount,
      },
      include: {
        openedBy: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });
  }

  async findMyOpenSession(openedById: number) {
    const session = await this.prisma.cashSession.findFirst({
      where: {
        openedById,
        status: CashSessionStatus.OPEN,
      },
      include: {
        openedBy: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    if (!session) {
      throw new NotFoundException('No tienes una sesión de caja abierta');
    }

    return session;
  }

  async close(openedById: number, dto: CloseCashSessionDto) {
    return this.prisma.$transaction(async (tx) => {
      const session = await tx.cashSession.findFirst({
        where: {
          openedById,
          status: CashSessionStatus.OPEN,
        },
        select: {
          id: true,
          openingAmount: true,
        },
      });

      if (!session) {
        throw new NotFoundException(
          'No tienes una sesión de caja abierta para cerrar',
        );
      }

      const cashSales = await tx.sale.aggregate({
        where: {
          cashSessionId: session.id,
          paymentMethod: PaymentMethod.CASH,
          paymentStatus: PaymentStatus.PAID,
        },
        _sum: {
          total: true,
        },
      });

      const expectedCash = session.openingAmount.plus(
        cashSales._sum.total ?? 0,
      );

      const closingAmount = new Prisma.Decimal(dto.closingAmount);
      const difference = closingAmount.minus(expectedCash);

      const closedSession = await tx.cashSession.update({
        where: {
          id: session.id,
        },
        data: {
          closingAmount,
          expectedCash,
          difference,
          status: CashSessionStatus.CLOSED,
          closedAt: new Date(),
        },
        include: {
          openedBy: {
            select: {
              id: true,
              fullName: true,
              email: true,
            },
          },
        },
      });

      return closedSession;
    });
  }
}
