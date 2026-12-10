import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CashSessionStatus } from '../../generated/prisma/enums.js';
import { OpenCashSessionDto } from './dto/open-cash-session.dto.js';
import { CloseCashSessionDto } from './dto/close-cash-session.dto.js';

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
    const session = await this.prisma.cashSession.findFirst({
      where: {
        openedById,
        status: CashSessionStatus.OPEN,
      },
      select: {
        id: true,
      },
    });

    if (!session) {
      throw new NotFoundException(
        'No tienes una sesión de caja abierta para cerrar',
      );
    }

    return this.prisma.cashSession.update({
      where: {
        id: session.id,
      },
      data: {
        closingAmount: dto.closingAmount,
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
  }
}
