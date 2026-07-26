import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveMapTarget } from '../src/utils/mapNavigation.js';

test('opens Google on desktop by default', () => {
  const target = resolveMapTarget({
    userAgent: 'Mozilla/5.0',
    preferredProvider: 'google',
    googleMapsUrl: 'https://google.example/maps',
    googleMapsAppUrl: 'comgooglemaps://google.example',
    yandexMapsUrl: 'yandexmaps://yandex.example',
    yandexMapsWebUrl: 'https://yandex.example/maps',
  });

  assert.equal(target.url, 'https://google.example/maps');
  assert.equal(target.provider, 'google');
});

test('opens Yandex on Android when preferred', () => {
  const target = resolveMapTarget({
    userAgent: 'Mozilla/5.0 (Android 14)',
    preferredProvider: 'yandex',
    googleMapsUrl: 'https://google.example/maps',
    googleMapsAppUrl: 'comgooglemaps://google.example',
    yandexMapsUrl: 'yandexmaps://yandex.example',
    yandexMapsWebUrl: 'https://yandex.example/maps',
  });

  assert.equal(target.url, 'yandexmaps://yandex.example');
  assert.equal(target.provider, 'yandex');
});
