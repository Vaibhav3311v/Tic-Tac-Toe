/**
 * AI Thought Visualizer for Tic-Tac-Toe
 * Handles DOM rendering for the AI Mind Visualizer panel.
 */

const AIVisualizer = (() => {
  // DOM Elements
  const nodesEl = document.getElementById('vis-nodes');
  const timeEl = document.getElementById('vis-time');
  const scoreEl = document.getElementById('vis-score');
  const consoleLogEl = document.getElementById('vis-console-log');
  const clearConsoleBtn = document.getElementById('btn-clear-console');

  // Initialize event listeners
  if (clearConsoleBtn) {
    clearConsoleBtn.addEventListener('click', () => {
      clearLog();
      log('Console cleared.', 'system-msg');
    });
  }

  /**
   * Clears the console log.
   */
  const clearLog = () => {
    if (consoleLogEl) consoleLogEl.innerHTML = '';
  };

  /**
   * Appends a log line to the visualizer console.
   * @param {string} text - Message to log
   * @param {string} type - 'system-msg', 'search-msg', 'success-msg', 'warning-msg', 'error-msg'
   */
  const log = (text, type = 'system-msg') => {
    if (!consoleLogEl) return;
    
    const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const logLine = document.createElement('div');
    logLine.className = `log-line ${type}`;
    logLine.innerHTML = `<span style="color: var(--text-dim); font-size: 0.7rem;">[${time}]</span> ${text}`;
    
    consoleLogEl.appendChild(logLine);
    consoleLogEl.scrollTop = consoleLogEl.scrollHeight;
  };

  /**
   * Updates general search metrics.
   */
  const updateMetrics = (nodes, time, score) => {
    if (nodesEl) nodesEl.textContent = nodes.toLocaleString();
    if (timeEl) timeEl.textContent = `${time} ms`;
    
    if (scoreEl) {
      if (score > 0) {
        scoreEl.textContent = `+${score} (AI Win)`;
        scoreEl.style.color = '#10b981';
      } else if (score < 0) {
        scoreEl.textContent = `${score} (Human Win)`;
        scoreEl.style.color = '#f43f5e';
      } else {
        scoreEl.textContent = '0 (Draw)';
        scoreEl.style.color = 'var(--text-main)';
      }
    }
  };

  /**
   * Resets the visualizer metrics to initial state.
   */
  const resetMetrics = () => {
    updateMetrics(0, 0, 0);
    resetHeatmap();
  };

  /**
   * Clears the heatmap values.
   */
  const resetHeatmap = () => {
    for (let i = 0; i < 9; i++) {
      const hCell = document.getElementById(`h-cell-${i}`);
      if (hCell) {
        hCell.className = 'heatmap-cell';
        const valSpan = hCell.querySelector('.h-val');
        if (valSpan) valSpan.textContent = '-';
      }
    }
  };

  /**
   * Renders the move scores heatmap.
   * @param {Array} currentBoard - State of the physical board
   * @param {Object} moveScores - Map of cell index to evaluated score
   * @param {number} selectedMove - Index of the move selected by AI
   */
  const renderHeatmap = (currentBoard, moveScores, selectedMove) => {
    for (let i = 0; i < 9; i++) {
      const hCell = document.getElementById(`h-cell-${i}`);
      if (!hCell) continue;

      const valSpan = hCell.querySelector('.h-val');
      
      // Reset classes
      hCell.className = 'heatmap-cell';
      
      // If cell is already played, show it
      if (currentBoard[i] !== '') {
        hCell.classList.add(currentBoard[i].toLowerCase() === 'x' ? 'player-x-played' : 'player-o-played');
        if (valSpan) {
          valSpan.textContent = currentBoard[i];
          valSpan.style.color = currentBoard[i] === 'X' ? 'var(--color-accent-x)' : 'var(--color-accent-o)';
        }
        continue;
      }

      // If cell is vacant, render its score
      const score = moveScores[i];
      if (score === undefined || score === null) {
        if (valSpan) valSpan.textContent = '-';
        continue;
      }

      // Display score text
      if (valSpan) {
        valSpan.textContent = score > 0 ? `+${score}` : score;
      }

      // Class based on score
      if (score > 0) {
        hCell.classList.add('score-win');
      } else if (score < 0) {
        hCell.classList.add('score-lose');
      } else {
        hCell.classList.add('score-draw');
      }

      // Highlight best move
      if (i === selectedMove) {
        hCell.classList.add('selected-move');
      }
    }
  };

  return {
    log,
    clearLog,
    updateMetrics,
    resetMetrics,
    renderHeatmap,
    resetHeatmap
  };
})();

// Export the module if environment supports it, else keep it global for browser loading
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AIVisualizer;
}
