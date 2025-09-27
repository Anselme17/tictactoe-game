const Player = (name, marker) => {
  let score = 0;
  return {
    getName: () => name,
    getMarker: () => marker,
    getScore: () => score,
    addScore: () => { score += 1; }
  };
};


const Gameboard = (() => {
  const board = Array(9).fill('');

  const setMark = (index, mark) => {
    if (index < 0 || index > 8) return false;
    if (board[index] !== '') return false;
    board[index] = mark;
    return true;
  };

  const getCell = (index) => board[index]

  const getBoard = () => board.slice()

  const reset = () => {
    for (let i = 0; i < board.length; i++) board[i] = '';
  };

  const isFull = () => board.every(cell => cell !== '');
  return { setMark, getCell, getBoard, reset, isFull };
})();




