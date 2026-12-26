# Plan Técnico — TecniFix Pro (Demo Taller de Servicio Técnico)

Aplicación web rápida, responsive (móvil y escritorio) y lista para demostración, construida con **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4** y **lucide-react**. Toda la interfaz está en español y los montos en dólares estadounidenses (USD).

## Arquitectura por fases
- **Fase 1 (actual):** Persistencia local en `localStorage` con 8 órdenes realistas precargadas y una interfaz de repositorio asíncrona (`OrderRepository`).
- **Fase 2 (siguiente):** Reemplazo de `LocalStorageOrderRepository` por `SupabaseOrderRepository` en `src/lib/storage.ts` sin reescribir componentes ni páginas.

## Estructura de carpetas

```text
c:\DEMO
├── PLAN.md
├── package.json
├── next.config.ts
├── postcss.config.mjs
├── tsconfig.json
└── src/
    ├── config/
    │   └── business.ts              # Marca personalizable (única fuente de verdad)
    ├── types/
    │   └── order.ts                 # Tipos de dominio, estados, inputs y proyección pública
    ├── lib/
    │   ├── color.ts                 # Derivación de variables CSS del color de acento
    │   ├── order-utils.ts           # Formato USD, fechas, métricas, WhatsApp y helpers
    │   ├── seed.ts                  # 8 órdenes realistas de demostración
    │   └── storage.ts               # OrderRepository + implementación localStorage
    ├── components/
    │   ├── AppShell.tsx             # Header desktop y navegación inferior móvil
    │   ├── MetricsCards.tsx         # 4 KPIs superiores del dashboard
    │   ├── OrderFormModal.tsx       # Crear/editar orden (y eliminar con confirmación)
    │   ├── OrderList.tsx            # Tarjetas en móvil y tabla ordenada en escritorio
    │   ├── PaymentModal.tsx         # Registro rápido de pago de saldo o abono
    │   ├── StatusBadge.tsx          # Badge de estado e icono por tipo de equipo
    │   └── Toast.tsx                # Notificaciones breves no intrusivas
    └── app/
        ├── globals.css              # Tailwind v4, variables de marca y estilos @media print
        ├── layout.tsx               # RootLayout en español con variables de marca
        ├── page.tsx                 # Dashboard principal del taller
        ├── ajustes/
        │   └── page.tsx             # Vista de marca activa, notas Fase 2 y reset de demo
        ├── orden/[codigo]/recibo/
        │   └── page.tsx             # Comprobante imprimible / Guardar PDF
        └── seguimiento/
            ├── page.tsx             # Consulta pública para clientes por código
            └── [codigo]/
                └── page.tsx         # Barra de progreso pública (sin datos sensibles)
```

## Modelo de datos

### `OrderStatus` (secuencial)
`Recibido` -> `En diagnóstico` -> `Esperando repuesto` -> `Listo` -> `Entregado`

### `DeviceType`
`Celular` | `Laptop` | `Consola` | `Otro`

### `PaymentRecord`
```ts
{
  id: string;
  amount: number;
  date: string;   // ISO 8601
  note: string;   // Ej. "Abono inicial", "Pago de saldo pendiente"
}
```

### `RepairOrder`
```ts
{
  id: string;
  code: string;            // Secuencial: ORD-1001, ORD-1002...
  customerName: string;
  customerPhone: string;   // WhatsApp local o internacional
  deviceType: DeviceType;
  brandModel: string;
  reportedIssue: string;
  internalNotes: string;   // Privado: solo visible en el panel del taller
  estimatedCost: number;
  deposit: number;         // Suma acumulada de pagos/abonos
  payments: PaymentRecord[];
  status: OrderStatus;
  createdAt: string;       // ISO 8601
  updatedAt: string;       // ISO 8601
}
```

### `PublicOrderTracking` (proyección segura)
Expone únicamente `code`, `customerLabel` (ej. `"Carlos M."`), `deviceType`, `brandModel`, `reportedIssue`, `status`, `estimatedCost`, `deposit`, `balance`, `createdAt` y `updatedAt`. **Nunca expone `internalNotes`, `customerPhone` ni órdenes de otros clientes.**

### Contrato `OrderRepository` (`src/lib/storage.ts`)
- `getAll(): Promise<RepairOrder[]>`
- `getByCode(code: string): Promise<RepairOrder | null>`
- `getPublicTrackingByCode(code: string): Promise<PublicOrderTracking | null>`
- `create(input: CreateOrderInput): Promise<RepairOrder>`
- `update(id: string, input: UpdateOrderInput): Promise<RepairOrder>`
- `advanceStatus(id: string): Promise<RepairOrder>`
- `recordPayment(id: string, amount: number, note?: string): Promise<RepairOrder>`
- `remove(id: string): Promise<void>`
- `resetDemoData(): Promise<RepairOrder[]>`

## Mapa de rutas

| Ruta | Propósito | Acceso |
| --- | --- | --- |
| `/` | Dashboard con 4 métricas, búsqueda, filtros por estado, tabla/cards y acciones rápidas | Taller |
| `/orden/[codigo]/recibo` | Comprobante limpio e imprimible (`window.print()` + `@media print`) | Taller |
| `/seguimiento` | Buscador público por código de orden | Cliente |
| `/seguimiento/[codigo]` | Progreso visual de 5 etapas sin notas internas ni teléfonos | Cliente |
| `/ajustes` | Resumen de configuración de marca, estado de persistencia y botón **Restaurar datos de demo** | Taller |
