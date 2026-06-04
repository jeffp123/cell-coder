const OPERATIONS = ['add1', 'add2', 'add3', 'burst', 'rest'];

function applyOperation(value, op) {
  if (op === 'add1') return value + 1;
  if (op === 'add2') return value + 2;
  if (op === 'add3') return value + 3;
  if (op === 'burst') return value * 2;
  if (op === 'rest') return value - 1;
  return value;
}

function simulate(sequence, startValue, limit) {
  let value = startValue;
  for (const op of sequence) {
    value = applyOperation(value, op);
    if (value > limit || value < 0) return null;
  }
  return value;
}

function hasSolution(puzzle) {
  const { start, target, limit, maxSteps } = puzzle;

  function search(sequence) {
    const result = simulate(sequence, start, limit);
    if (result === target) return true;
    if (sequence.length >= maxSteps) return false;
    for (const op of OPERATIONS) {
      if (search([...sequence, op])) return true;
    }
    return false;
  }

  return search([]);
}

function generatePuzzle() {
  const start = Math.floor(Math.random() * 3);
  const target = 6 + Math.floor(Math.random() * 9);
  const maxSteps = Math.random() < 0.5 ? 3 : 4;

  let puzzle;
  let attempts = 0;
  const maxAttempts = 100;

  do {
    const limitOffset = 3 + Math.floor(Math.random() * 4);
    puzzle = {
      start,
      target,
      limit: target + limitOffset,
      maxSteps
    };
    attempts++;
  } while (!hasSolution(puzzle) && attempts < maxAttempts);

  if (attempts >= maxAttempts) {
    return generatePuzzle();
  }

  return puzzle;
}

export { generatePuzzle, simulate, applyOperation, OPERATIONS };
