import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidShot } from './battleship.js';

test('isValidShot accepts an untouched square', () => {
  const board = {
    size: 10,
    ships: [],
    shots: []
  };

  assert.equal(isValidShot(board, 0, 0), true);
  assert.equal(isValidShot(board, 9, 9), true);
});

test('isValidShot rejects out-of-bounds coordinates', () => {
  const board = { size: 10, ships: [], shots: [] };

  assert.equal(isValidShot(board, -1, 0), false);
  assert.equal(isValidShot(board, 10, 0), false);
  assert.equal(isValidShot(board, 0, -1), false);
  assert.equal(isValidShot(board, 0, 10), false);
});

test('isValidShot rejects invalid coordinate types', () => {
  const board = { size: 10, ships: [], shots: [] };

  assert.equal(isValidShot(board, 1.5, 2), false);
  assert.equal(isValidShot(board, '1', 2), false);
  assert.equal(isValidShot(board, NaN, 2), false);
});

test('isValidShot rejects repeated shots', () => {
  const board = {
    size: 10,
    ships: [],
    shots: [{ x: 3, y: 4, hit: true }]
  };

  assert.equal(isValidShot(board, 3, 4), false);
  assert.equal(isValidShot(board, 4, 3), true);
});
import { createRandomBoard, updateBoard, isGameComplete } from './index.js';

test('random fleets are legal across 10000 boards', () => {
  let seed = 42;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 10000; i++) {
    const board = createRandomBoard(random);
    assert.equal(board.size, 10);
    assert.deepEqual(board.shots, []);
    assert.deepEqual(board.ships.map(s => [s.id,s.length]), [['carrier',5],['battleship',4],['cruiser',3],['submarine',3],['destroyer',2]]);
    const occupied = new Set();
    for (const ship of board.ships) {
      assert.equal(ship.cells.length, ship.length);
      const first = ship.cells[0];
      const horizontal = ship.cells[1].y === first.y;
      ship.cells.forEach((cell,j) => {
        assert.equal(cell.x, first.x + (horizontal ? j : 0));
        assert.equal(cell.y, first.y + (horizontal ? 0 : j));
        assert.ok(cell.x >= 0 && cell.x < 10 && cell.y >= 0 && cell.y < 10);
        const key = `${cell.x},${cell.y}`;
        assert.ok(!occupied.has(key));
        occupied.add(key);
      });
    }
    assert.equal(occupied.size,17);
  }
});
test('constant random sources terminate and are deterministic', () => {
  for (const value of [0,0.5,0.999999]) {
    const board = createRandomBoard(() => value);
    assert.equal(board.ships.length,5);
    assert.deepEqual(board,createRandomBoard(() => value));
  }
});
test('shots record hit and miss without mutating original', () => {
  const board = createRandomBoard(() => 0);
  const snapshot = JSON.stringify(board);
  const {x,y} = board.ships[0].cells[0];
  const hit = updateBoard(board,x,y);
  assert.deepEqual(hit.shots,[{x,y,hit:true}]);
  assert.equal(JSON.stringify(board),snapshot);
  assert.notEqual(hit.ships[0].cells[0],board.ships[0].cells[0]);
  const occupied = new Set(board.ships.flatMap(s=>s.cells.map(c=>`${c.x},${c.y}`)));
  const miss = Array.from({length:100},(_,i)=>({x:i%10,y:Math.floor(i/10)})).find(c=>!occupied.has(`${c.x},${c.y}`));
  assert.deepEqual(updateBoard(hit,miss.x,miss.y).shots[1],{...miss,hit:false});
  assert.throws(()=>updateBoard(hit,x,y),RangeError);
  assert.throws(()=>updateBoard(board,10,0),RangeError);
});
test('game completes only after all 17 ship cells are hit', () => {
  let board = createRandomBoard(() => 0);
  const cells = board.ships.flatMap(s=>s.cells);
  for (const {x,y} of cells) {
    assert.equal(isGameComplete(board),false);
    board = updateBoard(board,x,y);
  }
  assert.equal(isGameComplete(board),true);
});
