// One entry is stored per map and creature. The previous version stored true
// for a tame with no recorded sex; do not silently assign a sex to it.
export const slotsFor = creature => creature.hasSex ? ['male', 'female'] : ['tamed'];

export const slotLabels = {
  male: 'Hane',
  female: 'Hona',
  tamed: 'Tämjd',
  legacy: 'Tidigare tämjd'
};

export function progressFor(creature, entry) {
  const slots = slotsFor(creature);
  const legacy = creature.hasSex && (entry === true ||
    (entry?.legacy === true && !entry?.male && !entry?.female));
  const selected = slots.filter(slot => entry?.[slot] === true ||
    (!creature.hasSex && entry === true));
  const count = selected.length + Number(legacy);
  return { slots, selected, legacy, count, total: slots.length,
    started: count > 0, complete: selected.length === slots.length };
}

export function toggleSlot(creature, entry, slot) {
  const status = progressFor(creature, entry);
  if (slot === 'legacy') {
    // Removing an old, unclassified tame is an explicit user action.
    return status.legacy ? undefined : entry;
  }
  if (!status.slots.includes(slot)) return entry;
  const selected = new Set(status.selected);
  if (selected.has(slot)) selected.delete(slot);
  else selected.add(slot);
  // Selecting a sex classifies the old tame instead of double-counting it.
  return selected.size ? Object.fromEntries([...selected].map(key => [key, true])) : undefined;
}

export function sumProgress(pairs, checked) {
  return pairs.reduce((totals, { map, creature }) => {
    const status = progressFor(creature, checked[map.id + ':' + creature.id]);
    totals.count += status.count;
    totals.total += status.total;
    totals.completed += Number(status.complete);
    return totals;
  }, { count: 0, total: 0, completed: 0 });
}
