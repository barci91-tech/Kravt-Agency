import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatBriefForDriveDoc,
  formatTelegramDeepLink,
  generateReleaseRoadmap,
  validateBriefInput,
} from './briefBuilder';

test('validateBriefInput rejects empty required fields', () => {
  const result = validateBriefInput({
    artistName: 'A',
    contact: '',
    stage: 'scratch',
    selectedServiceIds: [],
    releaseGoal: '',
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.artistName);
  assert.ok(result.errors.contact);
  assert.ok(result.errors.selectedServiceIds);
});

test('validateBriefInput accepts valid artist brief', () => {
  const result = validateBriefInput({
    artistName: 'KRAVT Test Artist',
    contact: '@test_artist',
    stage: 'tracks_no_growth',
    selectedServiceIds: ['strategy', 'visual'],
    releaseGoal: 'Клип и промо в мае',
  });

  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
});

test('generateReleaseRoadmap includes РОСТ codeword, team roles, and Drive attachments', () => {
  const roadmap = generateReleaseRoadmap({
    artistName: 'NOIR WAVE',
    contact: '@noir_wave',
    stage: 'upcoming_release',
    selectedServiceIds: ['visual', 'pr', 'legal'],
    releaseGoal: 'Выпустить сингл и клип',
    attachedDriveFiles: [
      { id: '1', name: 'Demo_Master_v3.wav', webViewLink: 'https://drive.google.com/file/d/1' },
    ],
  });

  assert.equal(roadmap.phases.length, 3);
  assert.ok(roadmap.recommendedTeam.includes('Юлия KRAVT (Lead Producer)'));
  assert.ok(roadmap.recommendedTeam.includes('Продюсер съёмок'));
  assert.ok(roadmap.recommendedTeam.includes('Музыкальный юрист'));
  assert.ok(roadmap.telegramPitch.startsWith('РОСТ'));
  assert.ok(roadmap.telegramPitch.includes('Demo_Master_v3.wav'));
  assert.ok(roadmap.telegramDeepLink.startsWith('https://t.me/Jl_Kravt?text='));
});

test('formatTelegramDeepLink encodes message safely', () => {
  const url = formatTelegramDeepLink('РОСТ Тест & Пробел');
  assert.equal(
    url,
    'https://t.me/Jl_Kravt?text=%D0%A0%D0%9E%D0%A1%D0%A2%20%D0%A2%D0%B5%D1%81%D1%82%20%26%20%D0%9F%D1%80%D0%BE%D0%B1%D0%B5%D0%BB'
  );
});

test('formatBriefForDriveDoc produces structured plain-text document', () => {
  const input = {
    artistName: 'VELVET',
    contact: '@velvet_music',
    stage: 'brand_scale' as const,
    selectedServiceIds: ['digital', 'smm'],
    releaseGoal: 'Вывести релиз в чарты',
  };
  const roadmap = generateReleaseRoadmap(input);
  const doc = formatBriefForDriveDoc(input, roadmap);

  assert.ok(doc.includes('KRAVT — Продюсерский бриф'));
  assert.ok(doc.includes('VELVET'));
  assert.ok(doc.includes('DSP-специалист по плейлистам'));
});
