export function resolveMapTarget({
  userAgent,
  preferredProvider = 'google',
  googleMapsUrl,
  googleMapsAppUrl,
  yandexMapsUrl,
  yandexMapsWebUrl,
}) {
  const isAndroid = /Android/i.test(userAgent);
  const isIOS = /iPhone|iPad|iPod/i.test(userAgent);
  const normalizedProvider = preferredProvider === 'yandex' ? 'yandex' : 'google';

  if (isAndroid) {
    return normalizedProvider === 'yandex'
      ? { provider: 'yandex', url: yandexMapsUrl, isApp: true }
      : { provider: 'google', url: googleMapsAppUrl, isApp: true };
  }

  if (isIOS) {
    return normalizedProvider === 'yandex'
      ? { provider: 'yandex', url: yandexMapsWebUrl, isApp: false }
      : { provider: 'google', url: googleMapsAppUrl, isApp: true };
  }

  return normalizedProvider === 'yandex'
    ? { provider: 'yandex', url: yandexMapsWebUrl, isApp: false }
    : { provider: 'google', url: googleMapsUrl, isApp: false };
}
