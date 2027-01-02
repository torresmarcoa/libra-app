// Tipos y tarifas base extraídos de src/lib/services.ts del proyecto original.
// Las tarifas son referencia del prototipo; no constituyen un precio final.
export const services = [
  { type: 'librador', label: 'Librador / asesor', baseFee: 350 },
  { type: 'grua', label: 'Grúa', baseFee: 450 },
  { type: 'ambulancia', label: 'Ambulancia', baseFee: 800 },
  { type: 'mecanico', label: 'Mecánico', baseFee: 400 },
  { type: 'taller', label: 'Taller', baseFee: 350 },
  { type: 'combustible', label: 'Combustible', baseFee: 350 },
  { type: 'bateria', label: 'Batería', baseFee: 380 },
  { type: 'funeraria', label: 'Funeraria', baseFee: 1500 },
  { type: 'cerrajeria', label: 'Cerrajería', baseFee: 450 },
] as const;

export type ServiceType = (typeof services)[number]['type'];

export const statusLabel: Record<string, string> = {
  pending: 'Buscando proveedor',
  matched: 'Proveedor asignado',
  accepted: 'Aceptado',
  enroute: 'En camino',
  arrived: 'En el lugar',
  in_progress: 'En servicio',
  completed: 'Completado',
  cancelled: 'Cancelado',
};
