import { OrderStatus } from './types';

export function formatMoney(cents: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(cents / 100);
}

export function categoryLabel(category: string): string {
  switch (category) {
    case 'cuerdas':
      return 'Cuerdas y luthería';
    case 'estudio':
      return 'Estudio y micrófonos';
    case 'escenario':
      return 'Escenario, teclas y percusión';
    default:
      return category;
  }
}

export function orderStatusLabel(status: OrderStatus): string {
  switch (status) {
    case 'pagado':
      return 'Pago confirmado';
    case 'calibracion':
      return 'En banco de ajuste';
    case 'enviado':
      return 'En tránsito asegurado';
    case 'entregado':
      return 'Entregado en sala';
    case 'cancelado':
      return 'Cancelado';
    default:
      return status;
  }
}

export function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('es-MX', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
