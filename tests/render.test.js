import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exportSize, pressureWidth } from '../src/render.js';

test('export is the picture size', () => { assert.deepEqual(exportSize(4032, 3024), { width: 4032, height: 3024 }); });
test('pencil pressure widens 0.5x to 1.5x', () => {
  assert.equal(pressureWidth(10, 0), 5); assert.equal(pressureWidth(10, 1), 15); assert.equal(pressureWidth(10, 0.5), 10);
});
