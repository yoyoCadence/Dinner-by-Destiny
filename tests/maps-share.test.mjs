import assert from 'node:assert/strict';
import { loadBrowserFiles } from './helpers/browser-env.mjs';

const { window } = loadBrowserFiles(['import-util.js']);
const parse = (text) => JSON.parse(JSON.stringify(window.GMImport.parseMapsShare(text)));

// Phone share sheet: the name sits on the line before a short link that names nothing.
assert.deepEqual(parse('巷口牛肉麵（信義店）\nhttps://maps.app.goo.gl/AbC123xyz'),
  { name: '巷口牛肉麵（信義店）', url: 'https://maps.app.goo.gl/AbC123xyz', lat: null, lng: null });
assert.deepEqual(parse('Sushi Place - Google Maps https://maps.app.goo.gl/q1w2e3'),
  { name: 'Sushi Place', url: 'https://maps.app.goo.gl/q1w2e3', lat: null, lng: null });

// A full place URL gives the name and the pin.
assert.deepEqual(parse('https://www.google.com/maps/place/%E5%91%BD%E9%81%8B%E4%BE%BF%E7%95%B6/@25.0418,121.5654,17z/data=!3m1'),
  { name: '命運便當', url: 'https://www.google.com/maps/place/%E5%91%BD%E9%81%8B%E4%BE%BF%E7%95%B6/@25.0418,121.5654,17z/data=!3m1', lat: 25.0418, lng: 121.5654 });

// Search links: a text query is a name, a coordinate query is a pin.
assert.equal(parse('https://maps.google.com/?q=%E7%81%AB%E9%8D%8B+%E5%B1%80').name, '火鍋 局');
assert.deepEqual(parse('https://www.google.com/maps/search/?api=1&query=25.03,121.52'),
  { name: '', url: 'https://www.google.com/maps/search/?api=1&query=25.03,121.52', lat: 25.03, lng: 121.52 });

// Escaped punctuation inside a name stays part of the name.
assert.equal(parse('https://www.google.com/maps/search/?api=1&query=Fish%20%26%20Chips').name, 'Fish & Chips');
assert.equal(parse('https://www.google.com/maps/search/?api=1&query=C%2B%2B+Cafe').name, 'C++ Cafe');
assert.equal(parse('https://www.google.com/maps/place/A%26W+Restaurant/@25.1,121.5,17z').name, 'A&W Restaurant');
assert.equal(parse('https://www.google.com/maps/search/?api=1&query=25.03%2C121.52').lat, 25.03);

// Trailing punctuation from a chat message is not part of the link; out-of-range pins are ignored.
assert.equal(parse('來吃這家 https://maps.app.goo.gl/xyz。').url, 'https://maps.app.goo.gl/xyz');
assert.equal(parse('https://www.google.com/maps/@95.1,200.2,15z').lat, null);

// Text without a link is kept as the link field said it, and nothing is guessed.
assert.deepEqual(parse('朋友推薦的那家'), { name: '', url: '朋友推薦的那家', lat: null, lng: null });
assert.deepEqual(parse(''), { name: '', url: '', lat: null, lng: null });
assert.deepEqual(parse('%E0%A4%A broken https://maps.app.goo.gl/ok'), { name: '%E0%A4%A broken', url: 'https://maps.app.goo.gl/ok', lat: null, lng: null });

console.log('Maps share parsing tests passed.');
