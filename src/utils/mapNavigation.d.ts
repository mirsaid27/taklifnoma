export interface MapTarget {
  provider: 'google' | 'yandex';
  url: string;
  isApp: boolean;
}

export interface ResolveMapTargetParams {
  userAgent: string;
  preferredProvider?: 'google' | 'yandex';
  googleMapsUrl: string;
  googleMapsAppUrl: string;
  yandexMapsUrl: string;
  yandexMapsWebUrl: string;
}

export function resolveMapTarget(params: ResolveMapTargetParams): MapTarget;
