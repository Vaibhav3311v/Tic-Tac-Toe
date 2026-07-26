/**
 * Tic-Tac-Toe Main Game Controller
 * Manages board state, player turns, UI interactions, sounds, and stats.
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- Game State ---
  let board = ['', '', '', '', '', '', '', '', ''];
  let currentPlayer = 'X'; // X always starts
  let isGameOver = false;
  let gameMode = 'ai'; // 'ai' or 'pvp'
  let difficulty = 'unbeatable'; // 'easy', 'medium', 'unbeatable'
  let isSoundEnabled = true;
  let isAiThinking = false;
  
  // Score statistics
  let stats = {
    wins: 0,
    draws: 0,
    losses: 0
  };

  // Sound Synth Settings
  let audioCtx = null;

  // --- DOM Elements ---
  const cells = document.querySelectorAll('.cell');
  const boardEl = document.getElementById('game-board');
  const messageEl = document.getElementById('game-message');
  const strikeLineEl = document.getElementById('strike-line');
  
  const btnVsAi = document.getElementById('btn-vs-ai');
  const btnPassPlay = document.getElementById('btn-pass-play');
  const difficultyGroup = document.getElementById('difficulty-group');
  const diffEasy = document.getElementById('diff-easy');
  const diffMedium = document.getElementById('diff-medium');
  const diffUnbeatable = document.getElementById('diff-unbeatable');
  
  const playerXCard = document.getElementById('player-x-card');
  const playerOCard = document.getElementById('player-o-card');
  const nameXEl = document.getElementById('name-x');
  const nameOEl = document.getElementById('name-o');
  
  const btnReset = document.getElementById('btn-reset');
  const btnSoundToggle = document.getElementById('btn-sound-toggle');
  const soundIconEl = document.getElementById('sound-icon');
  
  const statWinsEl = document.getElementById('stat-wins');
  const statDrawsEl = document.getElementById('stat-draws');
  const statLossesEl = document.getElementById('stat-losses');

  // --- Initialize Audio Context ---
  const initAudio = () => {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
  };

  // Play synthetic retro sounds using Web Audio API oscillators
  const playSound = (type) => {
    if (!isSoundEnabled) return;
    initAudio();
    if (!audioCtx) return;

    // Create oscillator and gain node
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const now = audioCtx.currentTime;

    if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, now);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.05);
    } 
    else if (type === 'move-x') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now); // C5
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } 
    else if (type === 'move-o') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(392.00, now); // G4
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } 
    else if (type === 'win') {
      // Ascending arpeggio
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
      osc.frequency.setValueAtTime(1046.50, now + 0.24); // C6
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.45);
    } 
    else if (type === 'lose') {
      // Descending sad sliding note
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(293.66, now); // D4
      osc.frequency.exponentialRampToValueAtTime(146.83, now + 0.4); // D3
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.4);
    } 
    else if (type === 'draw') {
      // Buzzing draw tone
      osc.type = 'square';
      osc.frequency.setValueAtTime(220.00, now); // A3
      osc.frequency.setValueAtTime(207.65, now + 0.15); // G#3
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    }
  };

  // --- Statistics Persistence ---
  const loadStats = () => {
    const saved = localStorage.getItem('tictactoe_ai_lab_stats');
    if (saved) {
      try {
        stats = JSON.parse(saved);
      } catch (e) {
        console.error("Error loading stats", e);
      }
    }
    updateStatsUI();
  };

  const saveStats = () => {
    localStorage.setItem('tictactoe_ai_lab_stats', JSON.stringify(stats));
    updateStatsUI();
  };

  const updateStatsUI = () => {
    statWinsEl.textContent = stats.wins;
    statDrawsEl.textContent = stats.draws;
    statLossesEl.textContent = stats.losses;
  };

  const resetStats = () => {
    stats = { wins: 0, draws: 0, losses: 0 };
    saveStats();
  };

  // --- Board Coordinate Mapping for Win Strike-through ---
  const getStrikeLineStyle = (comboIndex) => {
    const styles = [
      // Rows [0, 1, 2], [3, 4, 5], [6, 7, 8]
      { width: '92%', height: '6px', top: '18%', left: '4%', transform: 'rotate(0deg)', transformOrigin: 'left center' },
      { width: '92%', height: '6px', top: '50%', left: '4%', transform: 'rotate(0deg)', transformOrigin: 'left center' },
      { width: '92%', height: '6px', top: '82%', left: '4%', transform: 'rotate(0deg)', transformOrigin: 'left center' },
      // Columns [0, 3, 6], [1, 4, 7], [2, 5, 8]
      { width: '6px', height: '92%', top: '4%', left: '18%', transform: 'rotate(0deg)', transformOrigin: 'center top' },
      { width: '6px', height: '92%', top: '4%', left: '50%', transform: 'rotate(0deg)', transformOrigin: 'center top' },
      { width: '6px', height: '92%', top: '4%', left: '82%', transform: 'rotate(0deg)', transformOrigin: 'center top' },
      // Diagonals [0, 4, 8], [2, 4, 6]
      { width: '122%', height: '6px', top: '8%', left: '8%', transform: 'rotate(45deg)', transformOrigin: '0 0' },
      { width: '122%', height: '6px', top: '8%', left: '92%', transform: 'rotate(135deg)', transformOrigin: '0 0' }
    ];
    return styles[comboIndex];
  };

  // --- Gameplay Logic ---

  // Update hover turn previews
  const updateHoverPreviews = () => {
    cells.forEach(cell => {
      cell.classList.remove('preview-x', 'preview-o');
      if (board[cell.dataset.index] === '' && !isGameOver && !isAiThinking) {
        cell.classList.add(currentPlayer === 'X' ? 'preview-x' : 'preview-o');
      }
    });
  };

  // Check if a player won and return details
  const getWinnerInfo = () => {
    for (let i = 0; i < MinimaxAI.WIN_COMBOS.length; i++) {
      const [a, b, c] = MinimaxAI.WIN_COMBOS[i];
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return { winner: board[a], comboIndex: i, cells: [a, b, c] };
      }
    }
    if (MinimaxAI.isBoardFull(board)) {
      return { winner: 'draw' };
    }
    return null;
  };

  // Orchestrate a move placement
  const makeMove = (index) => {
    if (board[index] !== '' || isGameOver || isAiThinking) return;

    board[index] = currentPlayer;
    const cellEl = cells[index];
    cellEl.textContent = currentPlayer;
    cellEl.classList.add(currentPlayer.toLowerCase());
    cellEl.disabled = true;

    playSound(currentPlayer === 'X' ? 'move-x' : 'move-o');
    
    // Check game condition
    const winInfo = getWinnerInfo();
    if (winInfo) {
      handleGameOver(winInfo);
    } else {
      // Toggle player
      currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
      
      // Update UI cards active state
      if (currentPlayer === 'X') {
        playerXCard.classList.add('active');
        playerOCard.classList.remove('active');
        messageEl.textContent = gameMode === 'ai' ? "Your Turn: Make a move!" : "Player X's Turn";
      } else {
        playerXCard.classList.remove('active');
        playerOCard.classList.add('active');
        messageEl.textContent = gameMode === 'ai' ? "🤖 AI is thinking..." : "Player O's Turn";
      }

      updateHoverPreviews();

      // Trigger AI turn if applicable
      if (gameMode === 'ai' && currentPlayer === 'O') {
        triggerAiTurn();
      }
    }
  };

  // Run the Minimax AI calculations
  const triggerAiTurn = () => {
    isAiThinking = true;
    boardEl.classList.add('disabled');
    
    // Log AI thinking
    const diffLabel = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);

    // Run Minimax logic in a tiny timeout to keep the browser thread responsive
    setTimeout(() => {
      const result = MinimaxAI.getAIMove(board, 'O', difficulty);
      
      if (result.bestMove === -1) {
        isAiThinking = false;
        boardEl.classList.remove('disabled');
        return;
      }

      // Add a slight delay before committing the move to feel natural
      setTimeout(() => {
        isAiThinking = false;
        boardEl.classList.remove('disabled');
        makeMove(result.bestMove);
      }, 350);

    }, 300);
  };

  // Handle victory/defeat/draw state
  const handleGameOver = (winInfo) => {
    isGameOver = true;
    updateHoverPreviews();
    
    playerXCard.classList.remove('active');
    playerOCard.classList.remove('active');

    if (winInfo.winner === 'draw') {
      messageEl.textContent = "It's a Draw!";
      messageEl.style.color = 'var(--text-muted)';
      playSound('draw');
      stats.draws++;
    } 
    else {
      // Flash winning cells
      winInfo.cells.forEach(idx => {
        cells[idx].style.animation = 'pulse-win 0.6s infinite alternate';
      });

      // Render glowing strike-through line
      const lineStyle = getStrikeLineStyle(winInfo.comboIndex);
      if (lineStyle) {
        Object.assign(strikeLineEl.style, {
          width: lineStyle.width,
          height: lineStyle.height,
          top: lineStyle.top,
          left: lineStyle.left,
          transform: lineStyle.transform,
          transformOrigin: lineStyle.transformOrigin
        });
        strikeLineEl.classList.add('active');
      }

      if (winInfo.winner === 'X') {
        messageEl.textContent = gameMode === 'ai' ? "Victory! You Won!" : "Player X Wins!";
        messageEl.style.color = '#10b981'; // Green
        playSound('win');
        stats.wins++;
      } else {
        messageEl.textContent = gameMode === 'ai' ? "Defeat! AI Won!" : "Player O Wins!";
        messageEl.style.color = 'var(--color-accent-o)'; // Rose
        
        if (gameMode === 'ai') {
          playSound('lose');
          stats.losses++;
        } else {
          playSound('win');
          stats.wins++; // Standard PvP wins tracking X
        }
      }
    }
    
    saveStats();
  };

  // Reset board
  const resetGame = () => {
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    isGameOver = false;
    isAiThinking = false;

    // Reset UI board cells
    cells.forEach(cell => {
      cell.textContent = '';
      cell.className = 'cell';
      cell.style.animation = '';
      cell.disabled = false;
    });

    // Reset strike line
    strikeLineEl.className = 'strike-line';
    Object.assign(strikeLineEl.style, {
      width: '0%',
      height: '0%',
      top: '0%',
      left: '0%',
      transform: 'none'
    });

    boardEl.classList.remove('disabled');

    // UI player card active
    playerXCard.classList.add('active');
    playerOCard.classList.remove('active');
    
    messageEl.textContent = gameMode === 'ai' ? "Your Turn: Make a move!" : "Player X's Turn";
    messageEl.style.color = 'var(--text-main)';

    updateHoverPreviews();
  };

  // --- Configuration Listeners ---
  
  // Game Mode Toggle
  btnVsAi.addEventListener('click', () => {
    if (gameMode === 'ai') return;
    playSound('click');
    gameMode = 'ai';
    btnVsAi.classList.add('active');
    btnPassPlay.classList.remove('active');
    difficultyGroup.style.display = 'flex';
    
    // Labels
    nameXEl.textContent = "Human";
    const diffLabel = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
    nameOEl.textContent = `AI (${diffLabel})`;
    
    resetGame();
  });

  btnPassPlay.addEventListener('click', () => {
    if (gameMode === 'pvp') return;
    playSound('click');
    gameMode = 'pvp';
    btnPassPlay.classList.add('active');
    btnVsAi.classList.remove('active');
    difficultyGroup.style.display = 'none';
    
    // Labels
    nameXEl.textContent = "Player 1";
    nameOEl.textContent = "Player 2";
    
    resetGame();
  });

  // AI Difficulties
  const setDifficulty = (newDiff, clickedBtn) => {
    if (difficulty === newDiff) return;
    playSound('click');
    difficulty = newDiff;
    
    [diffEasy, diffMedium, diffUnbeatable].forEach(btn => btn.classList.remove('active'));
    clickedBtn.classList.add('active');
    
    if (gameMode === 'ai') {
      const diffLabel = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
      nameOEl.textContent = `AI (${diffLabel})`;
    }
    
    resetGame();
  };

  diffEasy.addEventListener('click', () => setDifficulty('easy', diffEasy));
  diffMedium.addEventListener('click', () => setDifficulty('medium', diffMedium));
  diffUnbeatable.addEventListener('click', () => setDifficulty('unbeatable', diffUnbeatable));

  // Sound Toggle
  btnSoundToggle.addEventListener('click', () => {
    isSoundEnabled = !isSoundEnabled;
    soundIconEl.textContent = isSoundEnabled ? '🔊' : '🔇';
    btnSoundToggle.innerHTML = `<span id="sound-icon">${isSoundEnabled ? '🔊' : '🔇'}</span> Sound ${isSoundEnabled ? 'On' : 'Off'}`;
    
    if (isSoundEnabled) {
      playSound('click');
    }
  });

  // Reset Button
  btnReset.addEventListener('click', () => {
    playSound('click');
    resetGame();
  });

  // Cell clicks
  cells.forEach(cell => {
    cell.addEventListener('click', () => {
      const idx = parseInt(cell.dataset.index);
      makeMove(idx);
    });
  });

  // --- Initial Setup ---
  loadStats();
  updateHoverPreviews();
  
  // Double-check stylesheet pulse-win is defined in case we didn't add it.
  // We'll append it dynamically or it's inside style.css
});

// Keyframes addition for pulse-win which we'll append to style.css dynamically to make sure
// the victory pulse animation works flawlessly.
const styleSheet = document.createElement("style");
styleSheet.innerText = `
  @keyframes pulse-win {
    0% { background: rgba(16, 185, 129, 0.15); box-shadow: 0 0 10px rgba(16, 185, 129, 0.2); }
    100% { background: rgba(16, 185, 129, 0.4); box-shadow: 0 0 20px rgba(16, 185, 129, 0.5); }
  }
  .player-x-played { background: rgba(14, 165, 233, 0.08) !important; }
  .player-o-played { background: rgba(244, 63, 94, 0.08) !important; }
  .board.disabled { pointer-events: none; opacity: 0.85; }
`;
document.head.appendChild(styleSheet);
