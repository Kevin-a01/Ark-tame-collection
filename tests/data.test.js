import test from 'node:test';
import assert from 'node:assert/strict';
import { creatures, creatureRecords, toId } from '../src/data/creatures.js';
import { maps, mapRecords } from '../src/data/maps.js';

test('all 12 official ASE maps have unique ids and non-empty checklists', () => {
  assert.equal(maps.length, 12);
  assert.equal(new Set(maps.map(m => m.id)).size, 12);
  for (const map of maps) {
    assert.ok(map.creatures.length > 0);
    assert.equal(new Set(map.creatures).size, map.creatures.length, map.name);
    assert.ok(map.wikiUrl.startsWith('https://ark.wiki.gg/'));
  }
});

test('each creature id is unique and each map references known creatures', () => {
  assert.equal(Object.keys(creatures).length, creatureRecords.length);
  for (const map of mapRecords) {
    for (const name of map.names) {
      assert.equal(creatures[toId(name)]?.name, name, map.name + ': ' + name);
    }
  }
});

test('representative ASE creatures and variants appear on the appropriate maps', () => {
  const has = (map, name) => maps.find(m => m.id === map).creatures.includes(toId(name));
  assert.ok(has('island', 'Rhyniognatha'));
  assert.ok(has('island', 'Tek Rex'));
  assert.ok(has('scorched', 'Phoenix'));
  assert.ok(has('aberration', 'Aberrant Spino'));
  assert.ok(has('genesis1', 'X-Rex'));
  assert.ok(has('genesis2', 'R-Snow Owl'));
  assert.ok(has('fjordur', 'Desmodus'));
  assert.ok(!has('island', 'Desmodus'));
  assert.ok(!has('valguero', 'Rock Drake'));
  assert.ok(!has('island', 'DodoRex'));
});
