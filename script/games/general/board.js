import { effects } from './effects.js';
import games from './games.json';

class GameBoard {
  constructor() {
    this.sectionGame = document.querySelector('.game');
    this.scoreElement = document.querySelector('.score');
    this.scoreDigits = this.scoreElement.querySelectorAll('.score-digit');
    this.bonusElement = document.querySelector('.score-plus');
    this.welcomeScreen = document.querySelector('.welcome-screen');
    this.pauseButton = document.querySelector('.btn-pause');

    this.columns = 9;
    this.rows = 9;
    this.cells = [];

    this.offsets = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1]
    ];

    this.totalScore = 0;
    this.currentGame = null;
    this.isPaused = false;

    this.onPause = null;
    this.onResume = null;

    this.renderScore();
    this.createElements();
    this.addPauseListener();
    this.addWelcomeListener();
  }

  // Показывает текущий счёт.
  renderScore() {
    const value = String(this.totalScore).padStart(4, ' ');

    this.scoreDigits.forEach((digit, index) => {
      digit.textContent = value[index];
    });
  }

  // Добавляет очки и запускает визуальный эффект.
  addScore(points) {
    this.totalScore += points;
    if(this.totalScore > 9999) {
      this.totalScore = 9999;
    }

    this.renderScore();
    effects.scoreUp(this.bonusElement, points);
  }

  // Запускает гравитацию во всех столбцах.
  async graviti() {
    const columnPromises = [];
    for(let col = 0; col < this.columns; col++) {
      columnPromises.push(this.gravitiColumn(col));
    }

    await Promise.all(columnPromises);
  }

  // Опускает числа вниз внутри одного столбца.
  async gravitiColumn(col) {
    for(let row = this.rows - 2; row >= 0; row--) {
      const index = row * this.columns + col;
      let cell = this.cells[index];
      const value = cell.dataset.value;
      if(value === '') continue;
      let belowRow = row + 1;
      while(belowRow < this.rows) {
        const belowIndex = belowRow * this.columns + col;
        const belowCell = this.cells[belowIndex];
        if(belowCell.dataset.value === '') {
          cell.classList.add('fall');
          await new Promise(resolve => setTimeout(resolve, 120));
          belowCell.dataset.value = value;
          belowCell.className = `cell cell-${value}`;
          cell.dataset.value = '';
          cell.className = 'cell';
          cell = belowCell;
          row = belowRow;
          belowRow++;
        } else {
          break;
        }
      }
    }
  }

  // Преобразует индекс клетки в строку и колонку.
  toCoords(index) {
    const row = Math.floor(index / this.columns);
    const col = index % this.columns;
    return { row, col };
  }

  // Проверяет, находятся ли координаты внутри поля.
  isInside(row, col) {
    return row >= 0
      && row < this.rows
      && col >= 0
      && col < this.columns;
  }

  // Ищет соседние клетки с таким же значением.
  findNeighborn(coords, value) {
    const neighborn = [];

    for(const [dRow, dCol] of this.offsets) {
      const nRow = dRow + coords.row;
      const nCol = dCol + coords.col;
      if(!this.isInside(nRow, nCol)) continue;
      const nIndex = nRow * this.columns + nCol;
      const nCell = this.cells[nIndex];
      if(Number(nCell.dataset.value) !== value) continue;
      neighborn.push(nCell);
    }

    return neighborn;
  }

  // Один раз создаёт 81 клетку игрового поля.
  createElements() {
    for(let i = 0; i < this.columns * this.rows; i++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.value = '';
      this.cells.push(cell);
      this.sectionGame.appendChild(cell);
    }
  }

  // Получает текст конкретной игры из games.json.
  getGameText(gameName, key) {
    return games[gameName][key];
  }

  // Обнуляет счёт.
  resetScore() {
    this.totalScore = 0;
    this.renderScore();
  }

  // Полностью очищает поле.
  clearBoard() {
    this.cells.forEach(cell => {
      cell.dataset.value = '';
      cell.textContent = '';
      cell.className = 'cell';
      cell.style.backgroundColor = '';
      cell.style.transform = '';
      cell.style.transition = '';
    });

    this.sectionGame.style.transform = '';
    this.sectionGame.style.transition = '';
  }

  // Возвращает игровую область в исходное состояние.
reset() {
  this.sectionGame.onclick = null;
  this.sectionGame.onselectstart = null;
  this.sectionGame.ontransitionend = null;
  this.sectionGame.style.pointerEvents = '';
  const btnOption = document.querySelector('.btn-option');
  btnOption.onclick = null;
  btnOption.disabled = false;
  this.isPaused = false;
  this.onPause = null;
  this.onResume = null;
  this.pauseButton.innerHTML = '<span>Ⅱ</span>';

  this.clearBoard();
  this.resetScore();
}

  // Ставит текущую игру на паузу.
  pause() {
    if(this.isPaused) return;
    this.isPaused = true;
    this.sectionGame.style.pointerEvents = 'none';
    const btnOption = document.querySelector('.btn-option');
    btnOption.disabled = true;
    this.pauseButton.innerHTML = '<span>▶</span>';
    if(this.onPause) {
      this.onPause();
    }
  }

  // Продолжает игру после паузы.
  resume() {
    if(!this.isPaused) return;
    this.isPaused = false;
    this.sectionGame.style.pointerEvents = '';
    const btnOption = document.querySelector('.btn-option');
    btnOption.disabled = false;
    this.pauseButton.innerHTML = '<span>Ⅱ</span>';
    if(this.onResume) {
      this.onResume();
    }
  }

  // Переключает пауза / продолжить.
  togglePause() {
    if(this.isPaused) {
      this.resume();
    } else {
      this.pause();
    }
  }

  // Один раз подключает кнопку паузы.
  addPauseListener() {
    this.pauseButton.addEventListener('click', () => {
      this.togglePause();
    });
  }

  // Один раз подключает нижнюю кнопку "домой".
  addWelcomeListener() {
    const btnWelcome = document.querySelector('.footer-controls .btn-welcome');

    btnWelcome.addEventListener('click', () => {
      this.goWelcome();
    });
  }

  // Возвращает на экран выбора игры.
  goWelcome() {
    this.reset();
    this.welcomeScreen.style.display = 'flex';
  }
}

export const gameBoard = new GameBoard();