import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMetrikaId } from './analytics';
import { buildBriefWebhookPayload, resolveWebhookUrl } from './telegramWebhook';
import { generateReleaseRoadmap } from '../utils/briefBuilder';
import {
  computeAutoParallax,
  computeDepthParallax,
  computeScrolltideDepth,
  resolveActiveChapterId,
} from './studioArchitecture';

test('parseMetrikaId accepts valid Yandex Metrika IDs and rejects invalid input', () => {
  assert.equal(parseMetrikaId('98765432'), 98765432);
  assert.equal(parseMetrikaId(' 123456789 '), 123456789);
  assert.equal(parseMetrikaId(''), null);
  assert.equal(parseMetrikaId('123'), null);
  assert.equal(parseMetrikaId('ym-987654'), null);
});

test('resolveWebhookUrl validates safe http/https/relative endpoints', () => {
  assert.equal(
    resolveWebhookUrl('https://functions.yandexcloud.net/d4e12345'),
    'https://functions.yandexcloud.net/d4e12345'
  );
  assert.equal(resolveWebhookUrl(' /api/telegram '), '/api/telegram');
  assert.equal(resolveWebhookUrl('javascript:alert(1)'), null);
  assert.equal(resolveWebhookUrl(''), null);
});

test('buildBriefWebhookPayload trims fields and preserves РОСТ codeword', () => {
  const input = {
    artistName: '  MARCO  ',
    contact: '  @marco_tbd  ',
    stage: 'upcoming_release' as const,
    selectedServiceIds: ['visual', 'digital'],
    releaseGoal: '  Клип и DSP промо  ',
  };
  const roadmap = generateReleaseRoadmap(input);
  const payload = buildBriefWebhookPayload(input, roadmap, '2026-12-04T12:00:00.000Z');

  assert.equal(payload.source, 'kravt.site');
  assert.equal(payload.codeword, 'РОСТ');
  assert.equal(payload.artistName, 'MARCO');
  assert.equal(payload.contact, '@marco_tbd');
  assert.equal(payload.releaseGoal, 'Клип и DSP промо');
  assert.deepEqual(payload.selectedServiceIds, ['visual', 'digital']);
  assert.ok(payload.telegramPitch.startsWith('РОСТ'));
});

test('img-auto-parallax and scrolltide calculations clamp offsets and resolve active chapter', () => {
  const resting = computeAutoParallax({
    normX: 0.5,
    normY: 0.5,
    viewportRatio: 0.5,
    maxCursorPx: 8,
    maxScrollPx: 10,
    hovered: false,
  });
  assert.deepEqual(resting, { tx: 0, ty: 0, scale: 1.06 });

  const hoveredCorner = computeAutoParallax({
    normX: 2,
    normY: -1,
    viewportRatio: 0,
    maxCursorPx: 8,
    maxScrollPx: 10,
    hovered: true,
  });
  assert.deepEqual(hoveredCorner, { tx: -8, ty: 18, scale: 1.09 });

  const legacyCenter = computeDepthParallax(0.5, 0.5, 10);
  assert.deepEqual(legacyCenter, { tx: 0, ty: 0, scale: 1.05 });

  const depth = computeScrolltideDepth(500, 1000);
  assert.deepEqual(depth, {
    progress: 0.5,
    backdropShiftY: -16,
    gridShiftY: -34,
    haloShiftY: -55,
  });

  const active = resolveActiveChapterId(
    [
      { id: 'top', top: -1200 },
      { id: 'artists', top: -400 },
      { id: 'cases', top: 180 },
      { id: 'services', top: 900 },
    ],
    220
  );
  assert.equal(active, 'cases');
});
