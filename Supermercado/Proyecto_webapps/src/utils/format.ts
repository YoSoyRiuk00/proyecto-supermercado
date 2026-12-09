import { PurchaseMode } from '../types';

export function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateOnly(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

export function getUnitPrice(
  precioDetal: number,
  precioMayor: number,
  minMayor: number,
  cantidad: number,
  mode: PurchaseMode
): { unitPrice: number; isWholesaleApplied: boolean } {
  if (mode === 'mayor' && cantidad >= minMayor) {
    return { unitPrice: precioMayor, isWholesaleApplied: true };
  }
  return { unitPrice: precioDetal, isWholesaleApplied: false };
}
