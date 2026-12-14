# POS & E-commerce

Sistema de gestión comercial que integra un punto de venta (POS) y una tienda en línea. Permite administrar usuarios, productos, inventario, ventas, pedidos, compras, proveedores y sesiones de caja.

## Tecnologías utilizadas

- **Backend:** NestJS y TypeScript.
- **Base de datos:** PostgreSQL.
- **ORM:** Prisma.
- **Autenticación:** Passport y JWT.
- **Documentación API:** Swagger.
- **Gestor de paquetes:** pnpm.

## Proyecto desplegado

- **Aplicación:** https://sistema-de-gestion-e-commerce.onrender.com
- **Documentación API:** https://sistema-de-gestion-e-commerce.onrender.com/api/docs

## Requisitos previos

- Node.js
- pnpm
- PostgreSQL

## Instalación y ejecución local

### 1. Clonar el repositorio

```bash
git clone https://github.com/ivanjg-web/sistema-de-gestion-e-commerce.git
```

### 2. Ingresar al proyecto

```bash
cd sistema-de-gestion-e-commerce
```

### 3. Instalar las dependencias

```bash
pnpm install
```

### 4. Configurar las variables de entorno

Crear un archivo `.env` en la raíz del proyecto:

```env
PORT=3000
NODE_ENV=development
DATABASE_URL="postgresql://USUARIO:CONTRASEÑA@localhost:5432/pos_ecommerce"
JWT_SECRET="tu_clave_secreta"
JWT_EXPIRES_IN="1d"
```

Configurar los datos de conexión correspondientes a la base de datos PostgreSQL local.

### 5. Generar Prisma Client

```bash
pnpm exec prisma generate
```

### 6. Ejecutar las migraciones

```bash
pnpm exec prisma migrate dev
```

### 7. Crear los usuarios de prueba

```bash
pnpm exec prisma db seed
```

### 8. Iniciar el servidor

```bash
pnpm start:dev
```

Una vez iniciado, estarán disponibles:

- **API:** http://localhost:3000
- **Swagger:** http://localhost:3000/api/docs

## Usuarios de prueba

Se incluyen usuarios para probar los diferentes permisos del sistema:

| Rol         | Correo electrónico | Contraseña   |
| ----------- | ------------------ | ------------ |
| ADMIN       | admin@pos.test     | Admin1234    |
| CAJERO      | cajero@pos.test    | Caja1234     |
| VENDEDOR    | vendedor@pos.test  | Vendedor1234 |
| CLIENTE_WEB | cliente@pos.test   | Cliente1234  |

## Roles del sistema

- **ADMIN:** administración general del sistema.
- **CAJERO:** gestión de caja y operaciones de venta según sus permisos.
- **VENDEDOR:** registro de ventas según sus permisos.
- **CLIENTE_WEB:** consulta del catálogo, gestión de direcciones, carrito y pedidos en línea.
