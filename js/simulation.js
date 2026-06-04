import { simulate, applyOperation } from './puzzle.js';

const STEP_DELAY = 700;

async function runSimulation(sequence, puzzle, callbacks) {
  const { onStepStart, onStepComplete, onSuccess, onFailure } = callbacks;

  let value = puzzle.start;

  for (let i = 0; i < sequence.length; i++) {
    onStepStart(i, sequence[i], value);
    await new Promise(resolve => setTimeout(resolve, STEP_DELAY));

    const operation = sequence[i];
    const newValue = applyOperation(value, operation);

    if (newValue > puzzle.limit) {
      onFailure(`Too many! Your cell broke at step ${i + 1}. (Had ${value}, adding would make ${newValue}, but limit is ${puzzle.limit})`);
      return;
    }

    if (newValue < 0) {
      onFailure('Proteins can\'t go below zero!');
      return;
    }

    value = newValue;
    onStepComplete(i, value);
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  if (value === puzzle.target) {
    onSuccess(value);
  } else {
    onFailure(`You made ${value} proteins but needed ${puzzle.target}. Try again!`);
  }
}

export { runSimulation };
