const BLOCK_INFO = {
  add1: { label: '+1', displayName: 'Grow a bit', color: '#4ade80' },
  add2: { label: '+2', displayName: 'Grow more', color: '#22c55e' },
  add3: { label: '+3', displayName: 'Grow a lot', color: '#16a34a' },
  burst: { label: '×2', displayName: 'Burst!', color: '#f97316' },
  rest: { label: '−1', displayName: 'Rest', color: '#60a5fa' }
};

function renderGoal(puzzle) {
  const goal = document.getElementById('goal');
  goal.textContent = `Make exactly ${puzzle.target} proteins. Start at ${puzzle.start}.`;
}

function renderToolbox(onBlockClick) {
  const toolbox = document.getElementById('toolbox');
  toolbox.innerHTML = '';

  ['add1', 'add2', 'add3', 'burst', 'rest'].forEach(blockId => {
    const info = BLOCK_INFO[blockId];
    const button = document.createElement('button');
    button.className = 'block-button';
    button.style.backgroundColor = info.color;
    button.textContent = info.label;
    button.title = info.displayName;
    button.setAttribute('data-block-id', blockId);
    button.addEventListener('click', () => onBlockClick(blockId));
    toolbox.appendChild(button);
  });
}

function renderSequence(sequence, maxSteps, onSlotClick) {
  const sequenceArea = document.getElementById('sequence');
  sequenceArea.innerHTML = '';

  for (let i = 0; i < maxSteps; i++) {
    const slot = document.createElement('div');
    slot.className = 'sequence-slot';
    slot.setAttribute('data-slot-index', i);

    if (i < sequence.length) {
      const blockId = sequence[i];
      const info = BLOCK_INFO[blockId];
      slot.textContent = info.label;
      slot.style.backgroundColor = info.color;
      slot.classList.add('filled');
      slot.style.cursor = 'pointer';
      slot.addEventListener('click', () => onSlotClick(i));
    }

    setupDragDrop(slot, i, sequence.length, onSlotClick);
    sequenceArea.appendChild(slot);
  }
}

function setupDragDrop(slot, index, currentLength, onSlotClick) {
  let draggedFromIndex = null;

  slot.addEventListener('dragstart', (e) => {
    if (slot.classList.contains('filled')) {
      draggedFromIndex = index;
      slot.style.opacity = '0.5';
      e.dataTransfer.effectAllowed = 'move';
    }
  });

  slot.addEventListener('dragend', () => {
    slot.style.opacity = '1';
  });

  slot.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (slot.classList.contains('filled') || index === currentLength) {
      slot.style.outline = '3px dashed rgba(255, 255, 255, 0.5)';
    }
  });

  slot.addEventListener('dragleave', () => {
    slot.style.outline = 'none';
  });

  slot.addEventListener('drop', (e) => {
    e.preventDefault();
    slot.style.outline = 'none';

    if (draggedFromIndex !== null && draggedFromIndex !== index) {
      onSlotClick(draggedFromIndex);
      onSlotClick(index);
    }
  });

  slot.addEventListener('touchstart', (e) => {
    if (slot.classList.contains('filled')) {
      draggedFromIndex = index;
      slot.style.opacity = '0.5';
    }
  });

  slot.addEventListener('touchmove', (e) => {
    e.preventDefault();
  });

  slot.addEventListener('touchend', (e) => {
    slot.style.opacity = '1';
    if (draggedFromIndex !== null) {
      const touch = e.changedTouches[0];
      const element = document.elementFromPoint(touch.clientX, touch.clientY);
      const targetSlot = element?.closest('.sequence-slot');
      if (targetSlot && targetSlot !== slot && draggedFromIndex !== null) {
        const targetIndex = parseInt(targetSlot.getAttribute('data-slot-index'));
        if (targetIndex !== draggedFromIndex) {
          onSlotClick(draggedFromIndex);
          onSlotClick(targetIndex);
        }
      }
      draggedFromIndex = null;
    }
  });
}

function renderCell(value, target) {
  const counter = document.getElementById('protein-counter');
  counter.textContent = value;

  const bar = document.getElementById('protein-bar');
  const percentage = Math.min((value / (target * 1.5)) * 100, 100);
  bar.style.width = percentage + '%';

  if (value === target) {
    bar.style.backgroundColor = '#4ade80';
  } else if (value > target) {
    bar.style.backgroundColor = '#ef4444';
  } else {
    bar.style.backgroundColor = '#60a5fa';
  }

  renderProteinCircles(value);
}

function renderProteinCircles(count) {
  const container = document.getElementById('protein-circles');
  container.innerHTML = '';

  if (count === 0) return;

  const radius = 55;
  const angleStep = (Math.PI * 2) / Math.max(count, 1);

  for (let i = 0; i < count; i++) {
    const circle = document.createElement('div');
    circle.className = 'protein-circle';

    const angle = angleStep * i - Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;

    circle.style.left = `calc(50% + ${x}px)`;
    circle.style.top = `calc(50% + ${y}px)`;
    circle.style.transform = 'translate(-50%, -50%)';
    circle.style.animationDelay = `${i * 0.05}s`;

    container.appendChild(circle);
  }
}

function highlightStep(stepIndex) {
  const slots = document.querySelectorAll('.sequence-slot.filled');
  slots.forEach((slot, i) => {
    if (i === stepIndex) {
      slot.style.transform = 'scale(1.1)';
      slot.style.boxShadow = '0 0 15px rgba(255, 255, 255, 0.8)';
    } else {
      slot.style.transform = 'scale(1)';
      slot.style.boxShadow = 'none';
    }
  });
}

function clearHighlight() {
  const slots = document.querySelectorAll('.sequence-slot');
  slots.forEach(slot => {
    slot.style.transform = 'scale(1)';
    slot.style.boxShadow = 'none';
  });
}

function showSuccessAnimation() {
  const cell = document.getElementById('cell-display');
  cell.classList.add('success-burst');
  setTimeout(() => cell.classList.remove('success-burst'), 600);
}

function showFailureAnimation() {
  const cell = document.getElementById('cell-display');
  cell.classList.add('failure-flash');
  setTimeout(() => cell.classList.remove('failure-flash'), 300);
}

function showMessage(text, type = 'info') {
  const messageDiv = document.getElementById('message');
  messageDiv.textContent = text;
  messageDiv.className = 'message ' + type;
  messageDiv.style.display = 'block';
}

function clearMessage() {
  const messageDiv = document.getElementById('message');
  messageDiv.style.display = 'none';
  messageDiv.textContent = '';
}

function setControlsDisabled(disabled) {
  document.getElementById('run-button').disabled = disabled;
  document.getElementById('clear-button').disabled = disabled;
  document.querySelectorAll('.block-button').forEach(btn => btn.disabled = disabled);
  document.querySelectorAll('.sequence-slot').forEach(slot => {
    if (!disabled) {
      slot.style.cursor = slot.classList.contains('filled') ? 'pointer' : 'default';
    }
  });
}

function updateScorecard(puzzleNumber, solved) {
  document.getElementById('puzzle-number').textContent = puzzleNumber;
  document.getElementById('solved-count').textContent = solved;
}

export {
  renderGoal,
  renderToolbox,
  renderSequence,
  renderCell,
  highlightStep,
  clearHighlight,
  showSuccessAnimation,
  showFailureAnimation,
  showMessage,
  clearMessage,
  setControlsDisabled,
  updateScorecard,
  BLOCK_INFO
};
