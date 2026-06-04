import { generatePuzzle } from './puzzle.js';
import { runSimulation } from './simulation.js';
import {
  renderGoal, renderToolbox, renderSequence, renderCell,
  highlightStep, clearHighlight, showSuccessAnimation, showFailureAnimation,
  showMessage, clearMessage, setControlsDisabled, updateScorecard
} from './ui.js';

const state = {
  puzzle: null,
  sequence: [],
  puzzleNumber: 1,
  solved: 0,
  attempts: 0,
  phase: 'building'
};

function initializePuzzle() {
  state.puzzle = generatePuzzle();
  state.sequence = [];
  state.attempts = 0;
  state.phase = 'building';
  clearMessage();
  renderGoal(state.puzzle);
  renderSequence(state.sequence, state.puzzle.maxSteps, handleSlotClick);
  renderCell(state.puzzle.start, state.puzzle.target);
  updateScorecard(state.puzzleNumber, state.solved);
  setControlsDisabled(false);
}

function handleBlockClick(blockId) {
  if (state.phase !== 'building') return;
  if (state.sequence.length >= state.puzzle.maxSteps) return;
  state.sequence.push(blockId);
  renderSequence(state.sequence, state.puzzle.maxSteps, handleSlotClick);
}

function handleSlotClick(index) {
  if (state.phase !== 'building') return;
  state.sequence.splice(index, 1);
  renderSequence(state.sequence, state.puzzle.maxSteps, handleSlotClick);
}

function handleClear() {
  if (state.phase !== 'building') return;
  state.sequence = [];
  renderSequence(state.sequence, state.puzzle.maxSteps, handleSlotClick);
  clearMessage();
}

async function handleRun() {
  if (state.phase !== 'building' || state.sequence.length === 0) return;
  state.phase = 'running';
  setControlsDisabled(true);
  clearMessage();

  const callbacks = {
    onStepStart: (stepIndex, operation, currentValue) => {
      highlightStep(stepIndex);
    },
    onStepComplete: (stepIndex, newValue) => {
      renderCell(newValue, state.puzzle.target);
    },
    onSuccess: (finalValue) => {
      clearHighlight();
      state.phase = 'success';
      state.solved++;
      state.puzzleNumber++;
      showSuccessAnimation();
      showMessage(`You did it! Your cell made exactly ${finalValue} proteins!`, 'success');
      setTimeout(() => {
        initializePuzzle();
      }, 1500);
    },
    onFailure: (message) => {
      clearHighlight();
      state.phase = 'failure';
      showFailureAnimation();
      showMessage(message, 'failure');
      state.attempts++;
      setTimeout(() => {
        state.phase = 'building';
        state.sequence = [];
        renderSequence(state.sequence, state.puzzle.maxSteps, handleSlotClick);
        renderCell(state.puzzle.start, state.puzzle.target);
        setControlsDisabled(false);
      }, 1000);
    }
  };

  await runSimulation(state.sequence, state.puzzle, callbacks);
}

document.addEventListener('DOMContentLoaded', () => {
  renderToolbox(handleBlockClick);
  initializePuzzle();

  document.getElementById('run-button').addEventListener('click', handleRun);
  document.getElementById('clear-button').addEventListener('click', handleClear);
});

export { state };
