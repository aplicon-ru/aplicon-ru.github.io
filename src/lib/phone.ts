/**
 * tel:-ссылка из читаемого номера: «+7 3532 37 87 80» → «tel:+73532378780».
 * Нужна, чтобы с телефона номер запускал вызов, а не копировался вручную.
 */
export function telHref(phone: string) {
  const digits = phone.replace(/[^\d]/g, "");
  return `tel:${phone.trim().startsWith("+") ? "+" : ""}${digits}`;
}
