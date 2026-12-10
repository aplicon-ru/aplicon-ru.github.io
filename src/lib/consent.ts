/**
 * Согласие на cookie и веб-аналитику.
 *
 * Российская практика (152-ФЗ + позиция Роскомнадзора): cookie-идентификаторы вместе
 * с IP относятся к персональным данным, поэтому аналитику нельзя подключать до согласия.
 * Необходимые cookie (сессия ЛК, настройки доступности) ставятся всегда — без них сайт
 * не работает; на них согласие не требуется, но о них сказано в политике.
 */
export type Consent = {
  /** аналитические cookie (Яндекс.Метрика) */
  analytics: boolean;
  /** когда дано согласие (ISO) */
  ts: string;
  /** версия текста согласия — если поменяли баннер, спрашиваем заново */
  version: string;
};

export const CONSENT_KEY = "cookie_consent";
export const CONSENT_VERSION = "2026-12-10";

export function readConsent(): Consent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Consent>;
    if (parsed.version !== CONSENT_VERSION) return null;
    return { analytics: Boolean(parsed.analytics), ts: String(parsed.ts ?? ""), version: CONSENT_VERSION };
  } catch {
    return null;
  }
}

export function saveConsent(analytics: boolean): Consent {
  const consent: Consent = { analytics, ts: new Date().toISOString(), version: CONSENT_VERSION };
  localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
  window.dispatchEvent(new CustomEvent("cookie-consent", { detail: consent }));
  return consent;
}
