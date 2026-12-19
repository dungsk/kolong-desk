// npm test: which year the sheet is for, and what counts as a line on a 4 by 4 sheet
import test from 'node:test';
import assert from 'node:assert/strict';
import { goalYear, bingoLines } from '../js/core.js';

test('in December the sheet is already for next year', () => { assert.equal(goalYear('2026-12-20'), 2027); assert.equal(goalYear('2027-01-01'), 2027); assert.equal(goalYear('2027-11-30'), 2027); assert.equal(goalYear('2027-12-01'), 2028); });
test('rows, columns and both diagonals are lines', () => {
  assert.deepEqual(bingoLines([4, 5, 6, 7]), [[4, 5, 6, 7]]); assert.deepEqual(bingoLines([2, 6, 10, 14]), [[2, 6, 10, 14]]);
  assert.deepEqual(bingoLines([0, 5, 10, 15]), [[0, 5, 10, 15]]); assert.deepEqual(bingoLines([3, 6, 9, 12]), [[3, 6, 9, 12]]);
});
test('three in a row is not a line, and a run that wraps to the next row is not either', () => { assert.deepEqual(bingoLines([0, 1, 2]), []); assert.deepEqual(bingoLines([2, 3, 4, 5]), []); });
test('a full sheet has ten lines', () => assert.equal(bingoLines([...Array(16).keys()]).length, 10));
