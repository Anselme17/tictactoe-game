'use strict';

/* ---------- Player factory (non-singleton) ---------- */
const Player = (name, marker) => {
  let score = 0;
  return {
    getName: () => name,
    getMarker: () => marker,
    getScore: () => score,
    addScore: () => { score += 1; }
  };
};

/* ---------- Gameboard (singleton module) ---------- */
const Gameboard = (() => {
  const board = Array(9).fill('');
  const setMark = (index, mark) => {
    if (index < 0 || index > 8) return false;
    if (board[index] !== '') return false;
    board[index] = mark;
    return true;
  };
  const getCell = (index) => board[index];
  const getBoard = () => board.slice(); // copie
  const reset = () => {
    for (let i = 0; i < board.length; i++) board[i] = '';
  };
  const isFull = () => board.every(cell => cell !== '');
  return { setMark, getCell, getBoard, reset, isFull };
})();

/* ---------- DisplayController (singleton) ---------- */
const DisplayController = (() => {
  const boardEl = document.getElementById('board');
  const messageEl = document.getElementById('message');
  const restartBtn = document.getElementById('restart');
  const startBtn = document.getElementById('start-btn');
  const p1Input = document.getElementById('player1');
  const p2Input = document.getElementById('player2');
  const score1El = document.getElementById('score1');
  const score2El = document.getElementById('score2');

  // render board from array
  const renderBoard = (boardArr) => {
    boardEl.innerHTML = '';
    boardArr.forEach((cell, idx) => {
      const div = document.createElement('div');
      div.className = 'cell';
      div.dataset.index = idx;
      div.textContent = cell;
      boardEl.appendChild(div);
    });
  };

  const updateMessage = (text) => { messageEl.textContent = text; };
  const updateScores = (s1, s2) => { score1El.textContent = s1; score2El.textContent = s2; };

  // handlers will être "injected" par Game
  let onCellClick = null;
  let onRestart = null;
  let onStart = null;

  const bindHandlers = ({ handleCellClick, handleRestart, handleStart }) => {
    onCellClick = handleCellClick;
    onRestart = handleRestart;
    onStart = handleStart;

    // delegation pour les cellules
    boardEl.addEventListener('click', (e) => {
      const cell = e.target.closest('.cell');
      if (!cell) return;
      const idx = Number(cell.dataset.index);
      if (typeof onCellClick === 'function') onCellClick(idx);
    });

    restartBtn.addEventListener('click', () => { if (typeof onRestart === 'function') onRestart(); });

    startBtn.addEventListener('click', () => {
      const p1 = p1Input.value.trim() || 'Player 1';
      const p2 = p2Input.value.trim() || 'Player 2';
      if (typeof onStart === 'function') onStart(p1, p2);
    });
  };

  const init = () => {
    renderBoard(Gameboard.getBoard());
    updateMessage('Cliquez "Start" pour commencer');
  };

  return { init, renderBoard, updateMessage, updateScores, bindHandlers };
})();

/* ---------- Game (singleton) ---------- */
const Game = (() => {
  const winCombos = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];

  let players = [];
  let currentIndex = 0;
  let isOver = false;

  const start = (p1Name, p2Name) => {
    Gameboard.reset();
    players = [ Player(p1Name, 'X'), Player(p2Name, 'O') ];
    currentIndex = 0;
    isOver = false;
    DisplayController.updateScores(players[0].getScore(), players[1].getScore());
    DisplayController.renderBoard(Gameboard.getBoard());
    DisplayController.updateMessage(`${players[currentIndex].getName()} (${players[currentIndex].getMarker()}) — à toi de jouer`);
  };

  const playRound = (index) => {
    if (isOver) return;
    if (Gameboard.getCell(index) !== '') return; // case déjà prise

    const current = players[currentIndex];
    const placed = Gameboard.setMark(index, current.getMarker());
    if (!placed) return;

    DisplayController.renderBoard(Gameboard.getBoard());

    const winnerMarker = checkWinner();
    if (winnerMarker) {
      isOver = true;
      const winner = players.find(p => p.getMarker() === winnerMarker);
      winner.addScore();
      DisplayController.updateScores(players[0].getScore(), players[1].getScore());
      DisplayController.updateMessage(`${winner.getName()} (${winner.getMarker()}) a gagné ! 🎉`);
      return;
    }

    if (Gameboard.isFull()) {
      isOver = true;
      DisplayController.updateMessage("Match nul !");
      return;
    }

    // changer de joueur
    currentIndex = 1 - currentIndex;
    DisplayController.updateMessage(`${players[currentIndex].getName()} (${players[currentIndex].getMarker()}) — à toi de jouer`);
  };

  const checkWinner = () => {
    const board = Gameboard.getBoard();
    for (const combo of winCombos) {
      const [a,b,c] = combo;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
    }
    return null;
  };

  const restart = () => {
    Gameboard.reset();
    isOver = false;
    DisplayController.renderBoard(Gameboard.getBoard());
    DisplayController.updateMessage(`${players[currentIndex].getName()} (${players[currentIndex].getMarker()}) — à toi de jouer`);
  };

  const init = () => {
    DisplayController.bindHandlers({
      handleCellClick: playRound,
      handleRestart: restart,
      handleStart: start
    });
    DisplayController.init();
  };

  return { init, start, playRound, restart };
})();

/* Lance l'app */
document.addEventListener('DOMContentLoaded', () => {
  Game.init();
});
