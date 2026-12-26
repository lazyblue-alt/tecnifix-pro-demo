# TecniFix Pro — Demo para Taller de Servicio Técnico

Aplicación web moderna, rápida y responsive (móvil y escritorio) para gestionar un taller de reparación de celulares, laptops y consolas. Toda la interfaz está en español y los montos en dólares estadounidenses (USD).

## Funcionalidades principales (Fase 1)

- **Dashboard operativo (`/`):**
  - 4 tarjetas métricas: *Equipos en taller*, *Listos para entrega*, *Ingresos de hoy* (abonos + saldos cobrados hoy) y *Saldo pendiente total*.
  - Buscador por código, nombre de cliente o modelo de equipo, y filtros por estado (`Recibido`, `En diagnóstico`, `Esperando repuesto`, `Listo`, `Entregado`).
  - Vista adaptativa: tarjetas limpias en móvil y tabla ordenada en escritorio.
- **Órdenes, pagos y WhatsApp seguro:**
  - Crear, editar y eliminar órdenes con generación automática de códigos (`ORD-1001`, `ORD-1009`…).
  - Avance rápido de estado en 1 clic y registro de pagos parciales o totales.
  - Botón **WhatsApp** con mensaje prellenado según estado, saldo restante y enlace de seguimiento.
  - Protección para demos: las 8 órdenes precargadas usan teléfonos ficticios de Ecuador (`+593 99 000 0001` al `0008`). Si no configuras un número de prueba en Ajustes, WhatsApp abre `https://wa.me/?text=...` sin destinatario fijo para nunca contactar terceros.
- **Comprobante imprimible (`/orden/[codigo]/recibo`):**
  - Vista limpia con datos del taller, detalle del equipo, falla reportada (sin notas internas), desglose de pagos/saldo, términos de garantía y firmas.
  - Botón **Imprimir / Guardar PDF** optimizado con `@media print` para caber limpio en una sola hoja.
- **Seguimiento público (`/seguimiento` y `/seguimiento/[codigo]`):**
  - Consulta por código con barra de progreso visual de 5 etapas, sin exponer notas internas, teléfonos ni órdenes de otros clientes.
  - Impresión limpia (`print:hidden` en controles y bloque de WhatsApp).
- **Ajustes y prospección (`/ajustes`):**
  - **Generar enlace personalizado para prospecto:** crea y copia URLs con `?negocio=Nombre+Del+Local` listas para enviar por WhatsApp.
  - **Número de WhatsApp para pruebas de demo** (opcional) y botón **Restaurar datos de demo**.

## Personalización de marca

1. **Archivo central (`src/config/business.ts`):** edita nombre, eslogan, WhatsApp, dirección, horario, moneda (`$` / `USD`), color de acento y términos de garantía.
2. **Instantánea por URL (para demos):** abre la app con `?negocio=Nombre+Del+Local` (por ejemplo, `/?negocio=FixPhone+Express`). El nombre se guarda en `sessionStorage` y se mantiene al navegar al panel, al recibo, a `/seguimiento` y en los mensajes de WhatsApp.

## Ejecutar en local

```bash
npm install
npm run dev
```

Compilar para producción:

```bash
npm run build
npm run start
```

> **Nota en Windows PowerShell:** si la política de ejecución bloquea `npm.ps1`, usa `npm.cmd` y `npx.cmd`.

## Arquitectura y Fase 2 (Supabase)

- En la **Fase 1**, los datos persisten en `localStorage` con 8 órdenes realistas precargadas (`src/lib/seed.ts`).
- Toda la lógica de lectura/escritura pasa por la interfaz asíncrona `OrderRepository` en `src/lib/storage.ts`, pensada para conectar **Supabase** en la Fase 2 sin reescribir la UI.
- Consulta [PLAN.md](./PLAN.md) para ver la estructura de carpetas, modelo de datos y rutas.

## Despliegue en Vercel

1. Importa este repositorio en [Vercel](https://vercel.com/new).
2. Vercel detectará automáticamente Next.js (no requiere variables de entorno para la Fase 1).
3. Haz clic en **Deploy** para obtener tu enlace público listo para compartir por WhatsApp.
