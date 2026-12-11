import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { PrismaClient } from '../generated/prisma/client.js';
import {
  UserRole,
  OrderStatus,
  OrderSource,
  DeliveryMethod,
  PaymentMethod,
  PaymentStatus,
  CashSessionStatus,
  InventoryMovementType,
  PurchaseStatus,
} from '../generated/prisma/enums.js';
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

const categories = [
  {
    name: 'Computadores',
    description: 'Computadores portátiles y de escritorio',
  },
  {
    name: 'Accesorios',
    description: 'Accesorios y periféricos tecnológicos',
  },
  {
    name: 'Almacenamiento',
    description: 'Dispositivos de almacenamiento',
  },
];

const products = [
  {
    name: 'Laptop Lenovo IdeaPad 3',
    description: 'Portátil Lenovo para uso personal y profesional',
    sku: 'LAP-LEN-001',
    costPrice: 1800000,
    salePrice: 2250000,
    stock: 10,
    categoryName: 'Computadores',
  },
  {
    name: 'Laptop HP 15',
    description: 'Portátil HP de uso general',
    sku: 'LAP-HP-001',
    costPrice: 1900000,
    salePrice: 2400000,
    stock: 8,
    categoryName: 'Computadores',
  },
  {
    name: 'Mouse Logitech M170',
    description: 'Mouse inalámbrico Logitech',
    sku: 'MOU-LOG-001',
    costPrice: 35000,
    salePrice: 55000,
    stock: 20,
    categoryName: 'Accesorios',
  },
  {
    name: 'Teclado Logitech K120',
    description: 'Teclado USB Logitech',
    sku: 'TEC-LOG-001',
    costPrice: 45000,
    salePrice: 70000,
    stock: 15,
    categoryName: 'Accesorios',
  },
  {
    name: 'Memoria USB Kingston 64GB',
    description: 'Memoria USB de 64 GB',
    sku: 'USB-KIN-064',
    costPrice: 25000,
    salePrice: 40000,
    stock: 25,
    categoryName: 'Almacenamiento',
  },
  {
    name: 'Disco SSD Kingston 480GB',
    description: 'Unidad de estado sólido de 480 GB',
    sku: 'SSD-KIN-480',
    costPrice: 110000,
    salePrice: 155000,
    stock: 12,
    categoryName: 'Almacenamiento',
  },
];

const suppliers = [
  {
    name: 'Distribuidora Tecnológica SAS',
    documentNumber: '900123456-1',
    email: 'ventas@distribuidoratec.test',
    phone: '3001234567',
    address: 'Cali, Colombia',
  },
  {
    name: 'Comercializadora Digital SAS',
    documentNumber: '900654321-2',
    email: 'contacto@comercializadoradigital.test',
    phone: '3007654321',
    address: 'Bogotá, Colombia',
  },
];

const addresses = [
  {
    label: 'Casa',
    phone: '3001112233',
    addressLine: 'Calle 10 # 20-30',
    city: 'Cali',
    additionalInfo: 'Casa de dos pisos',
    isDefault: true,
  },
  {
    label: 'Trabajo',
    phone: '3001112233',
    addressLine: 'Carrera 5 # 15-20',
    city: 'Cali',
    additionalInfo: 'Edificio empresarial',
    isDefault: false,
  },
];

const purchaseData = {
  supplierDocument: '900123456-1',
  items: [
    {
      sku: 'TEC-LOG-001',
      quantity: 5,
      unitCost: 45000,
    },
    {
      sku: 'USB-KIN-064',
      quantity: 10,
      unitCost: 25000,
    },
  ],
};

const saleData = {
  items: [
    {
      sku: 'LAP-HP-001',
      quantity: 1,
    },
    {
      sku: 'MOU-LOG-001',
      quantity: 2,
    },
  ],
  paymentMethod: PaymentMethod.CASH,
};

const orderData = {
  source: OrderSource.WEB,
  deliveryMethod: DeliveryMethod.COURIER,
  status: OrderStatus.PAID,
  paymentMethod: PaymentMethod.TRANSFER,
  paymentStatus: PaymentStatus.PAID,
  items: [
    {
      sku: 'SSD-KIN-480',
      quantity: 1,
    },
    {
      sku: 'USB-KIN-064',
      quantity: 2,
    },
  ],
};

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

  for (const category of categories) {
    await prisma.category.upsert({
      where: { name: category.name },
      update: {},
      create: {
        name: category.name,
        description: category.description,
        isActive: true,
      },
    });

    console.log(`Categoría ${category.name} verificada.`);
  }

  for (const product of products) {
    const category = await prisma.category.findUnique({
      where: { name: product.categoryName },
      select: { id: true },
    });

    if (!category) {
      throw new Error(`No se encontró la categoría ${product.categoryName}`);
    }

    await prisma.product.upsert({
      where: { sku: product.sku },
      update: {},
      create: {
        name: product.name,
        description: product.description,
        sku: product.sku,
        costPrice: product.costPrice,
        salePrice: product.salePrice,
        stock: product.stock,
        isActive: true,
        categoryId: category.id,
      },
    });

    console.log(`Producto ${product.name} verificado.`);
  }

  for (const supplier of suppliers) {
    await prisma.supplier.upsert({
      where: { documentNumber: supplier.documentNumber },
      update: {},
      create: {
        name: supplier.name,
        documentNumber: supplier.documentNumber,
        email: supplier.email,
        phone: supplier.phone,
        address: supplier.address,
        isActive: true,
      },
    });

    console.log(`Proveedor ${supplier.name} verificado.`);
  }
  const customer = await prisma.user.findFirst({
    where: { role: UserRole.CLIENTE_WEB },
    select: { id: true },
  });

  if (!customer) {
    throw new Error('No se encontró un usuario CLIENTE_WEB');
  }

  for (const address of addresses) {
    const existingAddress = await prisma.address.findFirst({
      where: {
        userId: customer.id,
        label: address.label,
      },
      select: { id: true },
    });

    if (existingAddress) {
      console.log(`Dirección ${address.label} ya existe. Se omite.`);
      continue;
    }

    await prisma.address.create({
      data: {
        ...address,
        userId: customer.id,
      },
    });

    console.log(`Dirección ${address.label} creada correctamente.`);
  }

  await prisma.cart.upsert({
    where: { userId: customer.id },
    update: {},
    create: {
      userId: customer.id,
    },
  });

  console.log('Carrito del cliente verificado.');

  const cartProduct = await prisma.product.findUnique({
    where: { sku: 'MOU-LOG-001' },
    select: { id: true },
  });

  if (!cartProduct) {
    throw new Error('No se encontró el producto de prueba para el carrito');
  }

  const customerCart = await prisma.cart.findUnique({
    where: { userId: customer.id },
    select: { id: true },
  });

  if (!customerCart) {
    throw new Error('No se encontró el carrito del cliente');
  }

  await prisma.cartDetail.upsert({
    where: {
      cartId_productId: {
        cartId: customerCart.id,
        productId: cartProduct.id,
      },
    },
    update: {},
    create: {
      cartId: customerCart.id,
      productId: cartProduct.id,
      quantity: 2,
    },
  });

  console.log('Producto de prueba verificado en el carrito.');

  const admin = await prisma.user.findFirst({
    where: { role: UserRole.ADMIN },
    select: { id: true },
  });

  if (!admin) {
    throw new Error('No se encontró un usuario ADMIN');
  }

  const supplier = await prisma.supplier.findUnique({
    where: { documentNumber: purchaseData.supplierDocument },
    select: { id: true },
  });

  if (!supplier) {
    throw new Error('No se encontró el proveedor de prueba');
  }

  const purchaseItems = await Promise.all(
    purchaseData.items.map(async (item) => {
      const product = await prisma.product.findUnique({
        where: { sku: item.sku },
        select: { id: true },
      });

      if (!product) {
        throw new Error(`No se encontró el producto ${item.sku}`);
      }

      return {
        ...item,
        productId: product.id,
        subtotal: item.quantity * item.unitCost,
      };
    }),
  );

  const purchaseTotal = purchaseItems.reduce(
    (total, item) => total + item.subtotal,
    0,
  );

  const existingPurchase = await prisma.purchase.findFirst({
    where: {
      supplierId: supplier.id,
      userId: admin.id,
      total: purchaseTotal,
      status: PurchaseStatus.RECEIVED,
    },
    select: { id: true },
  });

  if (existingPurchase) {
    console.log('La compra de prueba ya existe. Se omite.');
  } else {
    await prisma.$transaction(async (tx) => {
      const purchase = await tx.purchase.create({
        data: {
          supplierId: supplier.id,
          userId: admin.id,
          total: purchaseTotal,
          status: PurchaseStatus.RECEIVED,
        },
      });

      for (const item of purchaseItems) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          select: { stock: true },
        });

        if (!product) {
          throw new Error(`No se encontró el producto ${item.sku}`);
        }

        const previousStock = product.stock;
        const newStock = previousStock + item.quantity;

        const purchaseDetail = await tx.purchaseDetail.create({
          data: {
            purchaseId: purchase.id,
            productId: item.productId,
            quantity: item.quantity,
            receivedQuantity: item.quantity,
            unitCost: item.unitCost,
            subtotal: item.subtotal,
          },
        });

        await tx.product.update({
          where: { id: item.productId },
          data: { stock: newStock },
        });

        await tx.inventoryMovement.create({
          data: {
            productId: item.productId,
            userId: admin.id,
            purchaseDetailId: purchaseDetail.id,
            type: InventoryMovementType.ENTRY,
            quantity: item.quantity,
            previousStock,
            newStock,
            reason: 'Entrada de inventario por compra inicial del seed',
          },
        });
      }
    });

    console.log('Compra de prueba y movimientos de inventario creados.');
  }

  const cashier = await prisma.user.findFirst({
    where: { role: UserRole.CAJERO },
    select: { id: true },
  });

  if (!cashier) {
    throw new Error('No se encontró un usuario CAJERO');
  }

  let cashSession = await prisma.cashSession.findFirst({
    where: {
      openedById: cashier.id,
      status: CashSessionStatus.OPEN,
    },
    select: { id: true },
  });

  if (!cashSession) {
    cashSession = await prisma.cashSession.create({
      data: {
        openedById: cashier.id,
        openingAmount: 200000,
        status: CashSessionStatus.OPEN,
      },
      select: { id: true },
    });

    console.log('Sesión de caja de prueba creada.');
  } else {
    console.log('Ya existe una sesión de caja abierta. Se conserva.');
  }

  const seller = await prisma.user.findFirst({
    where: { role: UserRole.VENDEDOR },
    select: { id: true },
  });

  if (!seller) {
    throw new Error('No se encontró un usuario VENDEDOR');
  }

  const existingSale = await prisma.sale.findFirst({
    where: {
      sellerId: seller.id,
      cashSessionId: cashSession.id,
      paymentMethod: saleData.paymentMethod,
    },
    select: { id: true },
  });

  if (existingSale) {
    console.log('La venta de prueba ya existe. Se omite.');
  } else {
    const saleItems = await Promise.all(
      saleData.items.map(async (item) => {
        const product = await prisma.product.findUnique({
          where: { sku: item.sku },
          select: {
            id: true,
            salePrice: true,
            stock: true,
          },
        });

        if (!product) {
          throw new Error(`No se encontró el producto ${item.sku}`);
        }

        if (product.stock < item.quantity) {
          throw new Error(`Stock insuficiente para ${item.sku}`);
        }

        return {
          ...item,
          productId: product.id,
          unitPrice: Number(product.salePrice),
          subtotal: Number(product.salePrice) * item.quantity,
        };
      }),
    );

    const saleTotal = saleItems.reduce(
      (total, item) => total + item.subtotal,
      0,
    );

    await prisma.$transaction(async (tx) => {
      const sale = await tx.sale.create({
        data: {
          sellerId: seller.id,
          cashSessionId: cashSession.id,
          total: saleTotal,
          paymentMethod: saleData.paymentMethod,
          paymentStatus: PaymentStatus.PAID,
        },
      });

      for (const item of saleItems) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          select: { stock: true },
        });

        if (!product || product.stock < item.quantity) {
          throw new Error(`Stock insuficiente para ${item.sku}`);
        }

        const previousStock = product.stock;
        const newStock = previousStock - item.quantity;

        await tx.saleDetail.create({
          data: {
            saleId: sale.id,
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            subtotal: item.subtotal,
          },
        });

        await tx.product.update({
          where: { id: item.productId },
          data: { stock: newStock },
        });

        await tx.inventoryMovement.create({
          data: {
            productId: item.productId,
            userId: seller.id,
            type: InventoryMovementType.SALE,
            quantity: -item.quantity,
            previousStock,
            newStock,
            reason: 'Salida de inventario por venta inicial del seed',
          },
        });
      }
    });

    console.log('Venta de prueba y movimientos de inventario creados.');
  }

  const shippingAddress = await prisma.address.findFirst({
    where: {
      userId: customer.id,
      isDefault: true,
    },
    select: {
      addressLine: true,
      city: true,
    },
  });

  if (!shippingAddress) {
    throw new Error('No se encontró una dirección predeterminada del cliente');
  }

  const orderItems = await Promise.all(
    orderData.items.map(async (item) => {
      const product = await prisma.product.findUnique({
        where: { sku: item.sku },
        select: {
          id: true,
          salePrice: true,
          stock: true,
        },
      });

      if (!product) {
        throw new Error(`No se encontró el producto ${item.sku}`);
      }

      if (product.stock < item.quantity) {
        throw new Error(`Stock insuficiente para ${item.sku}`);
      }

      return {
        ...item,
        productId: product.id,
        unitPrice: Number(product.salePrice),
        subtotal: Number(product.salePrice) * item.quantity,
      };
    }),
  );

  const orderTotal = orderItems.reduce(
    (total, item) => total + item.subtotal,
    0,
  );

  const existingOrder = await prisma.order.findFirst({
    where: {
      userId: customer.id,
      source: orderData.source,
      deliveryMethod: orderData.deliveryMethod,
      shippingAddress: shippingAddress.addressLine,
      total: orderTotal,
    },
    select: { id: true },
  });

  if (existingOrder) {
    console.log('El pedido de prueba ya existe. Se omite.');
  } else {
    await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          userId: customer.id,
          status: orderData.status,
          source: orderData.source,
          deliveryMethod: orderData.deliveryMethod,
          shippingAddress: shippingAddress.addressLine,
          city: shippingAddress.city,
          total: orderTotal,
          paymentMethod: orderData.paymentMethod,
          paymentStatus: orderData.paymentStatus,
        },
      });

      for (const item of orderItems) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          select: { stock: true },
        });

        if (!product || product.stock < item.quantity) {
          throw new Error(`Stock insuficiente para ${item.sku}`);
        }

        const previousStock = product.stock;
        const newStock = previousStock - item.quantity;

        await tx.orderDetail.create({
          data: {
            orderId: order.id,
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            subtotal: item.subtotal,
          },
        });

        await tx.product.update({
          where: { id: item.productId },
          data: { stock: newStock },
        });

        await tx.inventoryMovement.create({
          data: {
            productId: item.productId,
            userId: customer.id,
            type: InventoryMovementType.SALE,
            quantity: -item.quantity,
            previousStock,
            newStock,
            reason: 'Salida de inventario por pedido inicial del seed',
          },
        });
      }
    });

    console.log('Pedido web y movimientos de inventario creados.');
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
