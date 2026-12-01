const BOARD_SIZE = 10;

const FLEET = [
  { id: 'carrier', length: 5 },
  { id: 'battleship', length: 4 },
  { id: 'cruiser', length: 3 },
  { id: 'submarine', length: 3 },
  { id: 'destroyer', length: 2 }
];
export function isValidShot(board, x, y) {
  if (!Number.isInteger(x) || !Number.isInteger(y)) {
    return false;
  }

  if (x < 0 || x >= BOARD_SIZE || y < 0 || y >= BOARD_SIZE) {
    return false;
  }

  return !board.shots.some(
    (shot) => shot.x === x && shot.y === y
  );
}
function getShipCells(x, y, length, horizontal) {
  return Array.from({ length }, (_, i) => ({
    x: x + (horizontal ? i : 0),
    y: y + (horizontal ? 0 : i)
  }));
}
function canPlaceShip(cells, ships) {
  return cells.every(({ x, y }) => x >= 0 && x < BOARD_SIZE &&
    y >= 0 && y < BOARD_SIZE && !ships.some(ship =>
      ship.cells.some(cell => cell.x === x && cell.y === y)));
}

export function createRandomBoard(random = Math.random) {
  const ships = [];
  for (const ship of FLEET) {
    const candidates = [];
    for (let y = 0; y < BOARD_SIZE; y++) {
      for (let x = 0; x < BOARD_SIZE; x++) {
        for (const horizontal of [true, false]) {
          const cells = getShipCells(x, y, ship.length, horizontal);
          if (canPlaceShip(cells, ships)) candidates.push(cells);
        }
      }
    }
    const value = random();
    if (!(value >= 0 && value < 1)) throw new RangeError('Invalid random value');
    ships.push({ ...ship, cells: candidates[Math.floor(value * candidates.length)] });
  }
  return { size: BOARD_SIZE, ships, shots: [] };
}

export function updateBoard(board, x, y) {
  if (!isValidShot(board, x, y)) throw new RangeError('Invalid or repeated shot');
  const hit = board.ships.some(ship => ship.cells.some(cell => cell.x === x && cell.y === y));
  return {
    ...board,
    ships: board.ships.map(ship => ({ ...ship, cells: ship.cells.map(cell => ({ ...cell })) })),
    shots: [...board.shots.map(shot => ({ ...shot })), { x, y, hit }]
  };
}

export function isGameComplete(board) {
  return board.ships.length === FLEET.length && board.ships.every(ship =>
    ship.cells.every(cell => board.shots.some(shot => shot.hit && shot.x === cell.x && shot.y === cell.y)));
}
