import test from 'node:test';
import assert from 'node:assert/strict';
import { creatures, creatureRecords, toId } from '../src/data/creatures.js';
import { progressFor, toggleSlot, sumProgress } from '../src/progress.js';
import { pictureUrl, pictureSource } from '../src/images.js';
import { maps } from '../src/data/maps.js';

const rex = creatures[toId('Rex')];
const phoenix = creatures[toId('Phoenix')];

test('every creature has a sex flag and an attributed Wiki image filename', () => {
  for (const creature of creatureRecords) {
    assert.equal(typeof creature.hasSex, 'boolean', creature.name);
    assert.ok(creature.imageFile.endsWith('.png'), creature.name);
    assert.ok(pictureUrl(creature).startsWith('https://ark.wiki.gg/images/'));
    assert.ok(pictureSource(creature).startsWith('https://ark.wiki.gg/wiki/File:'));
  }
  assert.equal(creatures[toId('Tek Rex')].hasSex, true);
  assert.equal(creatures[toId('Griffin')].hasSex, false);
  assert.equal(creatures[toId('Maewing')].hasSex, false);
  assert.equal(creatures[toId('Basilisk')].hasSex, true);
  assert.equal(creatures[toId('Karkinos')].hasSex, true);
  assert.equal(creatures[toId('Aberrant Sabertooth Salmon')].hasSex, false);
  assert.equal(pictureUrl(creatures[toId('Aberrant Spino')]), 'https://ark.wiki.gg/images/Aberrant_Spinosaur.png');
});

test('male and female are independent; species is completed only with both', () => {
  assert.deepEqual(progressFor(rex, undefined).slots, ['male','female']);
  const male = toggleSlot(rex, undefined, 'male');
  assert.deepEqual(male, { male: true });
  assert.equal(progressFor(rex, male).count, 1);
  assert.equal(progressFor(rex, male).complete, false);
  const both = toggleSlot(rex, male, 'female');
  assert.equal(progressFor(rex, both).complete, true);
  assert.equal(progressFor(rex, both).count, 2);
  assert.deepEqual(toggleSlot(rex, both, 'male'), { female: true });
});

test('genderless species use a single independent target', () => {
  assert.deepEqual(progressFor(phoenix, undefined).slots, ['tamed']);
  const entry = toggleSlot(phoenix, undefined, 'tamed');
  assert.equal(progressFor(phoenix, entry).complete, true);
  assert.equal(toggleSlot(phoenix, entry, 'tamed'), undefined);
  assert.equal(toggleSlot(phoenix, undefined, 'male'), undefined);
});

test('legacy saved true is preserved without guessing sex', () => {
  assert.equal(progressFor(rex, true).legacy, true);
  assert.equal(progressFor(rex, true).count, 1);
  assert.equal(progressFor(rex, true).complete, false);
  assert.equal(progressFor(rex, true).started, true);
  assert.deepEqual(toggleSlot(rex, true, 'female'), { female: true });
  assert.equal(progressFor(rex, toggleSlot(rex, true, 'female')).count, 1);
  assert.equal(toggleSlot(rex, true, 'legacy'), undefined);
  assert.equal(progressFor(phoenix, true).complete, true);
});

test('map-specific progress does not leak across maps; totals count slots', () => {
  const island = maps.find(m => m.id === 'island');
  const center = maps.find(m => m.id === 'center');
  const pairs = [{ map: island, creature: rex }, { map: center, creature: rex }, { map: island, creature: phoenix }];
  assert.deepEqual(sumProgress(pairs, { 'island:rex': { male: true }, 'center:rex': { female: true }, 'island:phoenix': true }),
    { count: 3, total: 5, completed: 1 });
});
