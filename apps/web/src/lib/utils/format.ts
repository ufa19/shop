/**
 * Форматирует число в валюту KZT с пробелами для лучшей читаемости
 * @param price - Цена для форматирования
 * @returns Отформатированная строка (например, "749 990 ₸")
 */
export function formatPrice(price: number | string): string {
  const numPrice = typeof price === 'string' ? parseFloat(price) : price;

  // Форматируем число с пробелами каждые 3 цифры
  const formatted = numPrice.toLocaleString('ru-KZ', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  return `${formatted} ₸`;
}
