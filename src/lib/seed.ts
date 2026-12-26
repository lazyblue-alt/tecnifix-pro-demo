import type { RepairOrder } from '@/types/order';

function relativeIso(daysAgo: number, hoursAgo = 0): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(date.getHours() - hoursAgo);
  return date.toISOString();
}

/**
 * Genera 8 órdenes realistas con fechas relativas al día actual
 * para que las métricas de "Ingresos de hoy" siempre muestren actividad en la demo.
 */
export function createSeedOrders(): RepairOrder[] {
  const d0a = relativeIso(0, 1);
  const d0b = relativeIso(0, 2);
  const d0c = relativeIso(0, 4);
  const d1a = relativeIso(1, 2);
  const d1b = relativeIso(1, 5);
  const d2a = relativeIso(2, 1);
  const d2b = relativeIso(2, 4);
  const d3a = relativeIso(3, 2);
  const d3b = relativeIso(3, 6);

  return [
    {
      id: 'seed-1001',
      code: 'ORD-1001',
      customerName: 'Carlos Mendoza',
      customerPhone: '+593 99 000 0001',
      deviceType: 'Celular',
      brandModel: 'Apple iPhone 13',
      reportedIssue: 'Pantalla quebrada sin imagen; requiere cambio de módulo OLED completo y sellado.',
      internalNotes: 'True Tone respaldado. Módulo OLED soft probado 24h sin fantasmas. Face ID operativo.',
      estimatedCost: 185,
      deposit: 80,
      payments: [
        { id: 'pay-1001-1', amount: 80, date: d2a, note: 'Abono inicial' },
      ],
      status: 'Listo',
      createdAt: d2a,
      updatedAt: d0a,
    },
    {
      id: 'seed-1002',
      code: 'ORD-1002',
      customerName: 'Valentina Rojas',
      customerPhone: '+593 99 000 0002',
      deviceType: 'Consola',
      brandModel: 'Sony PlayStation 5',
      reportedIssue: 'Se apaga por sobrecalentamiento al jugar títulos exigentes; requiere mantenimiento y pasta térmica.',
      internalNotes: 'Revisar oxidación en el bloque del metal líquido y limpiar disipador trasero.',
      estimatedCost: 75,
      deposit: 30,
      payments: [
        { id: 'pay-1002-1', amount: 30, date: d0b, note: 'Abono inicial' },
      ],
      status: 'En diagnóstico',
      createdAt: d0b,
      updatedAt: d0a,
    },
    {
      id: 'seed-1003',
      code: 'ORD-1003',
      customerName: 'Mateo Silva',
      customerPhone: '+593 99 000 0003',
      deviceType: 'Celular',
      brandModel: 'Samsung Galaxy A54',
      reportedIssue: 'Pin de carga USB-C flojo; solo carga moviendo el cable y no activa carga rápida.',
      internalNotes: 'Ingresó con batería al 18%. Verificar placa secundaria antes de soldar puerto.',
      estimatedCost: 45,
      deposit: 20,
      payments: [
        { id: 'pay-1003-1', amount: 20, date: d0c, note: 'Abono inicial' },
      ],
      status: 'Recibido',
      createdAt: d0c,
      updatedAt: d0c,
    },
    {
      id: 'seed-1004',
      code: 'ORD-1004',
      customerName: 'Sofía Herrera',
      customerPhone: '+593 99 000 0004',
      deviceType: 'Consola',
      brandModel: 'Nintendo Switch OLED',
      reportedIssue: 'Joystick izquierdo con drift constante hacia arriba en los menús y juegos.',
      internalNotes: 'Se pidió par de análogos Hall Effect al proveedor; llegada estimada en 48h.',
      estimatedCost: 55,
      deposit: 25,
      payments: [
        { id: 'pay-1004-1', amount: 25, date: d3a, note: 'Abono inicial' },
      ],
      status: 'Esperando repuesto',
      createdAt: d3a,
      updatedAt: d1a,
    },
    {
      id: 'seed-1005',
      code: 'ORD-1005',
      customerName: 'Diego Paredes',
      customerPhone: '+593 99 000 0005',
      deviceType: 'Laptop',
      brandModel: 'ASUS VivoBook 15',
      reportedIssue: 'Cambio de batería agotada; el equipo se apaga al desconectar el cargador.',
      internalNotes: 'Batería nueva calibrada. Ciclos en 0, autonomía validada 5h reproducción continua.',
      estimatedCost: 110,
      deposit: 50,
      payments: [
        { id: 'pay-1005-1', amount: 50, date: d2b, note: 'Abono inicial' },
      ],
      status: 'Listo',
      createdAt: d2b,
      updatedAt: d0b,
    },
    {
      id: 'seed-1006',
      code: 'ORD-1006',
      customerName: 'Camila Torres',
      customerPhone: '+593 99 000 0006',
      deviceType: 'Laptop',
      brandModel: 'Apple MacBook Air M1',
      reportedIssue: 'Derrame leve de café sobre el teclado; teclas pegajosas y no enciende.',
      internalNotes: 'No conectar cargador. Desmontar lógica para baño ultrasónico y medir riel PP3V8_AON.',
      estimatedCost: 220,
      deposit: 60,
      payments: [
        { id: 'pay-1006-1', amount: 60, date: d1a, note: 'Abono inicial' },
      ],
      status: 'En diagnóstico',
      createdAt: d1a,
      updatedAt: d0b,
    },
    {
      id: 'seed-1007',
      code: 'ORD-1007',
      customerName: 'Andrés Morales',
      customerPhone: '+593 99 000 0007',
      deviceType: 'Celular',
      brandModel: 'Xiaomi Redmi Note 13 Pro',
      reportedIssue: 'Batería degradada y limpieza de malla del altavoz auricular con sonido bajo.',
      internalNotes: 'Cliente probó audio y carga en mostrador. Garantía de 90 días explicada.',
      estimatedCost: 65,
      deposit: 65,
      payments: [
        { id: 'pay-1007-1', amount: 25, date: d3b, note: 'Abono inicial' },
        { id: 'pay-1007-2', amount: 40, date: d0a, note: 'Pago de saldo pendiente' },
      ],
      status: 'Entregado',
      createdAt: d3b,
      updatedAt: d0a,
    },
    {
      id: 'seed-1008',
      code: 'ORD-1008',
      customerName: 'Lucía Fernández',
      customerPhone: '+593 99 000 0008',
      deviceType: 'Consola',
      brandModel: 'Xbox Series S',
      reportedIssue: 'No da señal de video en TV; pines del puerto HDMI doblados.',
      internalNotes: 'Pistas del HDMI intactas. Esperando lote de puertos OEM reforzados.',
      estimatedCost: 95,
      deposit: 40,
      payments: [
        { id: 'pay-1008-1', amount: 40, date: d1b, note: 'Abono inicial' },
      ],
      status: 'Esperando repuesto',
      createdAt: d1b,
      updatedAt: d1a,
    },
  ];
}
