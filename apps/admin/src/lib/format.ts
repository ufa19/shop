/**
 * Format price with Kazakh Tenge currency
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('ru-RU').format(price) + ' ₸';
}

/**
 * Format number with spaces for thousands
 */
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('ru-RU').format(num);
}
