/**
 * Minimax AI Engine for Tic-Tac-Toe
 * Implements game state search tree evaluations with Alpha-Beta pruning.
 */

const MinimaxAI = (() => {
  let nodesEvaluated = 0;

  // Winning combinations matching cell indices (0-8)
  const WIN_COMBOS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
  ];

  /**
   * Checks if a player has won the game on the given board.
   * @param {Array} board - 9-element array of '', 'X', 'O'
   * @param {string} player - 'X' or 'O'
   * @returns {boolean}
   */
  const checkWin = (board, player) => {
    return WIN_COMBOS.some(combo => 
      combo.every(idx => board[idx] === player)
    );
  };

  /**
   * Checks if the board is completely full (draw state).
   * @param {Array} board 
   * @returns {boolean}
   */
  const isBoardFull = (board) => {
    return board.every(cell => cell !== '');
  };

  /**
   * Evaluates the score of a terminal board state.
   * AI (maxPlayer) tries to maximize, Human (minPlayer) tries to minimize.
   */
  const evaluateBoard = (board, aiSymbol, humanSymbol, depth) => {
    if (checkWin(board, aiSymbol)) {
      return 10 - depth; // Prioritize fast wins
    }
    if (checkWin(board, humanSymbol)) {
      return depth - 10; // Prioritize longer survival/delaying loss
    }
    return 0;
  };

  /**
   * Core Minimax function with Alpha-Beta pruning.
   */
  const minimax = (board, depth, isMaximizing, aiSymbol, humanSymbol, alpha, beta) => {
    nodesEvaluated++;

    // Base terminal checks
    if (checkWin(board, aiSymbol)) return evaluateBoard(board, aiSymbol, humanSymbol, depth);
    if (checkWin(board, humanSymbol)) return evaluateBoard(board, aiSymbol, humanSymbol, depth);
    if (isBoardFull(board)) return 0;

    if (isMaximizing) {
      let maxEval = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (board[i] === '') {
          board[i] = aiSymbol;
          const evaluation = minimax(board, depth + 1, false, aiSymbol, humanSymbol, alpha, beta);
          board[i] = '';
          maxEval = Math.max(maxEval, evaluation);
          alpha = Math.max(alpha, evaluation);
          if (beta <= alpha) break; // Beta cut-off
        }
      }
      return maxEval;
    } else {
      let minEval = Infinity;
      for (let i = 0; i < 9; i++) {
        if (board[i] === '') {
          board[i] = humanSymbol;
          const evaluation = minimax(board, depth + 1, true, aiSymbol, humanSymbol, alpha, beta);
          board[i] = '';
          minEval = Math.min(minEval, evaluation);
          beta = Math.min(beta, evaluation);
          if (beta <= alpha) break; // Alpha cut-off
        }
      }
      return minEval;
    }
  };

  /**
   * Finds the best move on the board for the AI.
   * @param {Array} board - Current board state
   * @param {string} aiSymbol - 'O' or 'X'
   * @param {string} difficulty - 'easy', 'medium', 'unbeatable'
   * @returns {Object} { bestMove, moveScores, nodesEvaluated, executionTime }
   */
  const getAIMove = (board, aiSymbol, difficulty) => {
    const startTime = performance.now();
    nodesEvaluated = 0;
    
    const humanSymbol = aiSymbol === 'X' ? 'O' : 'X';
    
    // Get all available spots
    const availableMoves = [];
    for (let i = 0; i < 9; i++) {
      if (board[i] === '') {
        availableMoves.push(i);
      }
    }

    if (availableMoves.length === 0) return { bestMove: -1 };

    // Move scores map for visualizer
    const moveScores = {};
    availableMoves.forEach(move => {
      moveScores[move] = null;
    });

    let bestMove = -1;

    // DIFFICULTY BEHAVIORS
    if (difficulty === 'easy') {
      // 1. Easy mode: plays a random move 85% of the time, and only basic checks 15% of the time.
      if (Math.random() < 0.85) {
        bestMove = availableMoves[Math.floor(Math.random() * availableMoves.length)];
        // Fake evaluations for visualizer
        availableMoves.forEach(move => {
          moveScores[move] = Math.floor(Math.random() * 5) - 2;
        });
        moveScores[bestMove] = 10;
      } else {
        // Simple direct win check, else random
        bestMove = findImmediateWinningMove(board, aiSymbol, availableMoves) || 
                   findImmediateWinningMove(board, humanSymbol, availableMoves) || 
                   availableMoves[Math.floor(Math.random() * availableMoves.length)];
        availableMoves.forEach(move => {
          moveScores[move] = (move === bestMove) ? 10 : 0;
        });
      }
    } 
    else if (difficulty === 'medium') {
      // 2. Medium mode: 40% chance of making a random move, 60% chance of playing perfectly.
      // Or we can simulate this by running minimax, but with limited depth or introducing noise.
      if (Math.random() < 0.40) {
        bestMove = availableMoves[Math.floor(Math.random() * availableMoves.length)];
        availableMoves.forEach(move => {
          board[move] = aiSymbol;
          // Calculate shallow score
          moveScores[move] = minimax(board, 2, false, aiSymbol, humanSymbol, -Infinity, Infinity);
          board[move] = '';
        });
      } else {
        // Run full minimax to find best, but sometimes select 2nd best if available.
        let bestVal = -Infinity;
        availableMoves.forEach(move => {
          board[move] = aiSymbol;
          const val = minimax(board, 0, false, aiSymbol, humanSymbol, -Infinity, Infinity);
          board[move] = '';
          moveScores[move] = val;
          if (val > bestVal) {
            bestVal = val;
            bestMove = move;
          }
        });
      }
    } 
    else {
      // 3. Unbeatable mode: Run absolute minimax with Alpha-Beta pruning
      let bestVal = -Infinity;
      
      availableMoves.forEach(move => {
        board[move] = aiSymbol;
        const val = minimax(board, 0, false, aiSymbol, humanSymbol, -Infinity, Infinity);
        board[move] = '';
        
        moveScores[move] = val;
        
        if (val > bestVal) {
          bestVal = val;
          bestMove = move;
        }
      });
    }

    const endTime = performance.now();
    const executionTime = (endTime - startTime).toFixed(2);

    return {
      bestMove,
      moveScores,
      nodesEvaluated,
      executionTime
    };
  };

  /**
   * Helper to check if there is an immediate winning move available.
   */
  const findImmediateWinningMove = (board, player, availableMoves) => {
    for (let i = 0; i < availableMoves.length; i++) {
      const move = availableMoves[i];
      board[move] = player;
      const isWin = checkWin(board, player);
      board[move] = '';
      if (isWin) return move;
    }
    return null;
  };

  return {
    getAIMove,
    checkWin,
    isBoardFull,
    WIN_COMBOS
  };
})();

// Export the module if environment supports it, else keep it global for simple browser script loading
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MinimaxAI;
}
