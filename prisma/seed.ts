import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { PrismaClient } from '../generated/prisma/client.js';
import { UserRole } from '../generated/prisma/enums.js';
import { PrismaPg } from '@prisma/adapter-pg';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('La variable DATABASE_URL no está configurada');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: databaseUrl,
  }),
});

interface SeedUser {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
}

const users: SeedUser[] = [
  {
    fullName: process.env.SEED_ADMIN_NAME ?? '',
    email: process.env.SEED_ADMIN_EMAIL ?? '',
    password: process.env.SEED_ADMIN_PASSWORD ?? '',
    role: UserRole.ADMIN,
  },
  {
    fullName: process.env.SEED_CASHIER_NAME ?? '',
    email: process.env.SEED_CASHIER_EMAIL ?? '',
    password: process.env.SEED_CASHIER_PASSWORD ?? '',
    role: UserRole.CAJERO,
  },
  {
    fullName: process.env.SEED_SELLER_NAME ?? '',
    email: process.env.SEED_SELLER_EMAIL ?? '',
    password: process.env.SEED_SELLER_PASSWORD ?? '',
    role: UserRole.VENDEDOR,
  },
  {
    fullName: process.env.SEED_CUSTOMER_NAME ?? '',
    email: process.env.SEED_CUSTOMER_EMAIL ?? '',
    password: process.env.SEED_CUSTOMER_PASSWORD ?? '',
    role: UserRole.CLIENTE_WEB,
  },
];

async function main() {
  for (const user of users) {
    if (!user.fullName || !user.email || !user.password) {
      throw new Error(`Faltan variables de entorno para el rol ${user.role}`);
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: user.email },
      select: { id: true },
    });

    if (existingUser) {
      console.log(`El usuario ${user.email} ya existe. Se omite.`);
      continue;
    }

    const passwordHash = await bcrypt.hash(user.password, 10);

    await prisma.user.create({
      data: {
        fullName: user.fullName,
        email: user.email,
        passwordHash,
        role: user.role,
        isActive: true,
      },
    });

    console.log(`Usuario ${user.email} creado correctamente.`);
  }
}

main()
  .catch((error: unknown) => {
    console.error('Error al ejecutar el seed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
