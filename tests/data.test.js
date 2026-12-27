import test from 'node:test';
import assert from 'node:assert/strict';
import { creatures, creatureRecords, toId } from '../src/data/creatures.js';
import { maps, mapRecords, checklistCreatureIds, isSpecialTame } from '../src/data/maps.js';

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

test('normal checklist excludes optional fish-basket and temporary tames on every map', () => {
  for (const map of maps) {
    const standard = checklistCreatureIds(map);
    const expanded = checklistCreatureIds(map, true);
    assert.deepEqual(expanded, map.creatures);
    assert.ok(standard.length > 0);
    for (const id of standard) {
      assert.ok(!isSpecialTame(map, id), map.name + ': ' + id);
      assert.ok(!creatures[id].tameKind);
    }
    for (const id of expanded.filter(id => !standard.includes(id))) {
      assert.ok(isSpecialTame(map, id));
    }
  }
  const island = maps.find(m => m.id === 'island');
  for (const name of ['Coelacanth', 'Piranha', 'Sabertooth Salmon', 'Leech', 'Diseased Leech', 'Trilobite', 'Liopleurodon', 'Titanosaur']) {
    assert.ok(!checklistCreatureIds(island).includes(toId(name)));
    assert.ok(checklistCreatureIds(island, true).includes(toId(name)));
  }
  assert.equal(checklistCreatureIds(island).length, 96);
});

test('egg, gestation, passive and knockout tames are still normal goals', () => {
  const has = (map, name) => checklistCreatureIds(maps.find(m => m.id === map)).includes(toId(name));
  for (const [map, name] of [
    ['island', 'Rex'], ['island', 'Rhyniognatha'], ['island', 'Giant Bee'],
    ['scorched', 'Fire Wyvern'], ['aberration', 'Reaper King'], ['aberration', 'Rock Drake'],
    ['genesis1', 'Magmasaur'], ['valguero', 'Deinonychus'], ['fjordur', 'Desmodus']
  ]) assert.ok(has(map, name), map + ': ' + name);
});

test('variant-specific map assignments and Crystal Isles transfer requirement', () => {
  const map = id => maps.find(m => m.id === id);
  const has = (id, name, extra = false) => checklistCreatureIds(map(id), extra).includes(toId(name));
  assert.ok(has('extinction', 'Rock Elemental')); // rare normal spawn; Rubble Golem is a different untameable variant
  assert.ok(has('scorched', 'Rock Elemental'));
  assert.ok(!has('fjordur', 'Rock Elemental', true));
  assert.ok(has('fjordur', 'X-Rock Elemental'));
  assert.ok(!has('genesis2', 'Gasbags', true));
  assert.ok(has('genesis2', 'R-Gasbags'));
  assert.ok(has('fjordur', 'R-Gasbags'));
  assert.ok(!has('crystal', 'Basilisk'));
  assert.ok(has('crystal', 'Basilisk', true));
  assert.ok(has('aberration', 'Basilisk'));
  for (const m of maps) {
    for (const name of ['Alpha Raptor', 'Cnidaria', 'Rubble Golem', 'Ammonite', 'Corrupted Rex', 'Broodmother Lysrix']) {
      assert.ok(!has(m.id, name, true), m.name + ': ' + name);
    }
  }
});
