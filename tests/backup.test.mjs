import assert from 'node:assert/strict';
import { createStoreHarness } from './helpers/browser-env.mjs';

// A backup round-trips the user's data: an imported place, a manual place, a meal, ratings and settings.
{
  const env = createStoreHarness();
  const store = env.renderStore();
  store.applyImport([{ id: 'g-1', name: '巷口麵店', lat: 25.04, lng: 121.5, cuisine: 'noodle', reviewText: '湯頭很好' }], []);
  env.renderStore().addManualRestaurant({ name: '公司樓下便當' });
  const seed = env.renderStore().state.restaurants[0];
  env.renderStore().logMeal({ restId: seed.id, name: seed.name, date: '2026-12-01', cost: 180, note: '加辣' });
  env.renderStore().setRating(seed.id, 5);
  env.renderStore().setSetting('theme', 'dark');
  env.renderStore().snooze('g-1', 3);
  const before = env.renderStore().state;

  const text = env.window.exportBackup(before, new Date('2026-12-23T00:00:00Z'));
  const file = JSON.parse(text);
  assert.equal(file.format, 'dinner-by-destiny-backup');
  assert.equal(file.version, 1);
  assert.equal(file.exportedAt, '2026-12-23T00:00:00.000Z');

  const fresh = createStoreHarness();
  const restored = fresh.window.parseBackup(text);
  fresh.renderStore().restoreBackup(restored);
  const after = fresh.renderStore().state;
  assert.equal(after.restaurants.map((r) => r.id).sort().join(','), before.restaurants.map((r) => r.id).sort().join(','));
  assert.equal(after.restaurants.find((r) => r.id === 'g-1').reviewText, '湯頭很好');
  assert.ok(after.restaurants.find((r) => r.id === 'g-1').excludedUntil, 'snooze survives');
  assert.ok(after.restaurants.some((r) => r.source === 'manual' && r.name === '公司樓下便當'));
  assert.equal(after.restaurants.find((r) => r.id === seed.id).rating, 5);
  assert.equal(after.diary.length, 1);
  assert.equal(after.diary[0].note, '加辣');
  assert.equal(after.settings.theme, 'dark');
  // Restored state is what the app then keeps in localStorage.
  assert.equal(JSON.parse(fresh.localStorage.getItem('dinner_by_destiny_v1')).diary[0].cost, 180);
}

// Anything that is not a backup of this version is refused with a reason, before any state changes.
{
  const env = createStoreHarness();
  const bad = [
    ['not json', /無法讀取/],
    [JSON.stringify({ format: 'other', version: 1, state: {} }), /不是今晚吃命的備份檔/],
    [JSON.stringify({ format: 'dinner-by-destiny-backup', version: 2, state: {} }), /不同版本/],
    [JSON.stringify({ format: 'dinner-by-destiny-backup', version: 1, state: { restaurants: [], diary: 'x', settings: {} } }), /不完整/],
    [JSON.stringify({ format: 'dinner-by-destiny-backup', version: 1 }), /不完整/],
  ];
  for (const [text, message] of bad) assert.throws(() => env.window.parseBackup(text), message);
}

// Older fields are filled in and broken diary rows are dropped; a BOM is accepted.
{
  const env = createStoreHarness();
  const text = '\uFEFF' + JSON.stringify({ format: 'dinner-by-destiny-backup', version: 1, state: {
    restaurants: [],
    diary: [
      { id: 'd1', name: '晚餐', date: '2026-12-01', cost: '200', note: 5 },
      null, { id: 'd2' }, { id: 'd3', name: '午餐' }, { id: 'd4', name: '宵夜', date: 'yesterday' },
    ],
    settings: { theme: 'minimal' },
  } });
  const next = env.window.parseBackup(text);
  // Only rows with an id, a name and a YYYY-MM-DD date are kept, because Stats reads d.date directly.
  assert.equal(next.diary.length, 1);
  assert.equal(next.diary[0].id, 'd1');
  assert.equal(next.diary[0].cost, null);
  assert.equal(next.diary[0].note, '');
  assert.equal(next.settings.theme, 'minimal');
  assert.equal(next.settings.diceStyle, 'dice');
  assert.ok(Array.isArray(next.friends) && next.friends.length > 0);
  assert.ok(next.restaurants.length >= env.window.SEED_RESTAURANTS.length, 'seed places come back as migrate() does');
}

console.log('Backup tests passed.');
