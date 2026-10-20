import { gameBoard } from '../general/board.js';
import { effects } from './effects.js';


class GameB {
  constructor() {
    this.a = null;
    this.b = null;
    this.onStop = null;
    this.isAnimating = false;
    this.plusCount = 4;
    this.directions = [
                        [-1, 0],
                        [1, 0],
                        [0, -1],
                        [0, 1],
                        [-1, -1],
                        [-1, 1],
                        [1, -1],
                        [1, 1]
                      ];
  }

  start() {
    const time = document.querySelector('.time-round');
    const header = document.querySelector('.header');

    gameBoard.resetScore();

    this.plusCount = 4;
    this.a = null;
    this.b = null;

    time.style.display = 'none';
    header.style.gridTemplateColumns = '1fr 1fr';

    this.addOptionListener();
    this.fillStartGamB();
    this.clickCell();
    this.disableSelect();
  }
  // Записывает значение в клетку и показывает его в интерфейсе.
  setCell(cell, value) {
      cell.dataset.value = value;
      cell.innerHTML = '';
      const number = document.createElement('span');
      number.className = 'cell-number';
      number.textContent = value;
      cell.appendChild(number);
  }

  // Полностью очищает значение выбранной клетки.
  clearCell(cell) {
    cell.dataset.value = '';
    cell.textContent = '';
  }

  // Снимает выделение с двух выбранных клеток и очищает a и b.
  resetSelection() {
    this.a.style.backgroundColor = '';
    this.b.style.backgroundColor = '';
    this.a = null;
    this.b = null;
  }

  // Заполняет первые 35 клеток случайными числами от 1 до 9.
  fillStartGamB() {
    for(let i = 0; i < 36; i++) {
      const randomNumber = Math.floor(Math.random() * 9) + 1;
      const cell = gameBoard.cells[i];
      this.setCell(cell, randomNumber);
      cell.className = 'cell cellGameB';
    }
  }

  // Запрещает выделение текста мышкой на игровом поле.
  disableSelect() {
    gameBoard.sectionGame.addEventListener('selectstart', event => {
      event.preventDefault();
    });
  }

  // Обрабатывает выбор двух клеток и проверяет, можно ли их удалить.
  clickCell() {
    gameBoard.sectionGame.addEventListener('click', async event => {
      if (this.isAnimating) return;
      const cell = event.target.closest('.cell');
      if (!cell) return;
      if (this.a === null) {
        cell.style.backgroundColor = '#76acc738';
        this.a = cell;
      } else if (this.a === cell) {
        cell.style.backgroundColor = '';
        this.a = null;
      } else if (this.b === null) {
        cell.style.backgroundColor = '#76acc738';
        this.b = cell;
      }

      if (this.a !== null && this.b !== null) {
        const isMatch = this.matchNumber();
        const isNeighbor = this.isNeighbor();
        if (isMatch && isNeighbor) {
            this.isAnimating = true;
            await effects.connect(this.a, this.b);
            await Promise.all([
              effects.explode(this.a),
              effects.explode(this.b)
            ]);
            this.clearCell(this.a);
            this.clearCell(this.b);
            this.shiftEmptyRows();
            gameBoard.addScore(2);
            this.checkGameOver();
            this.isAnimating = false;
          }
        this.resetSelection();
      }
    });
  }

  // Находит первые видимые заполненные клетки по 8 направлениям.
  getVisibleNeighbors(cell) {
      const index = gameBoard.cells.indexOf(cell);
      const { row, col } = gameBoard.toCoords(index);
      const neighbors = [];
      for(const [dRow, dCol] of this.directions) {
          let nextRow = row + dRow;
          let nextCol = col + dCol;
          while(gameBoard.isInside(nextRow, nextCol)) {
                const nextIndex = nextRow * gameBoard.columns + nextCol;
                const nextCell = gameBoard.cells[nextIndex];
                if(nextCell.dataset.value !== '') {
                   neighbors.push(nextCell);
                   break;
                }
                nextRow += dRow;
                nextCol += dCol;
              }
        }
      return neighbors;
  }

  // Проверяет, является ли b видимым соседом a.
  isNeighbor() {
      const neighbors = this.getVisibleNeighbors(this.a);
      return neighbors.includes(this.b);
  }

  // Проверяет совпадение чисел.
  matchNumber(cellA = this.a, cellB = this.b) {
      const numA = +cellA.dataset.value;
      const numB = +cellB.dataset.value;
      return numA + numB === 10 || numA === numB;
  }

  // Сдвигает строки после удаления клеток.
  shiftEmptyRows() {
      const emptyRows = this.findEmptyRows();
      const endRow = this.findLastFilledRow();
      this.moveRows(emptyRows, endRow);
  }

  // Проверяет, полностью ли пустое поле.
  isBoardEmpty() {
      return gameBoard.cells.every(cell => {
      return cell.dataset.value === '';
      });
  }

  // Проверяет, остался ли хотя бы один допустимый ход.
  hasAvailableMove() {
    return gameBoard.cells
      .filter(cell => cell.dataset.value !== '')
      .some(cell => {
        const neighbors = this.getVisibleNeighbors(cell);
        return neighbors.some(neighbor => this.matchNumber(cell, neighbor));
      });
  }

  // Проверяет два варианта завершения игры.
  checkGameOver() {
    if(this.isBoardEmpty()) {
      this.onStop?.('win');
      return;
    }

    if(!this.hasAvailableMove() && this.plusCount === 0) {
      this.onStop?.('lose');
    }
  }

  // Находит полностью пустые строки.
  findEmptyRows() {
    return Array.from({ length: gameBoard.rows }, (_, row) => row)
      .filter(row => {
        const start = row * gameBoard.columns;
        const cells = gameBoard.cells.slice(start, start + gameBoard.columns);
        return cells.every(cell => cell.dataset.value === '');
      });
  }

  // Находит индекс последней заполненной клетки.
  findLastFilledIndex() {
    return gameBoard.cells.findLastIndex(cell => cell.dataset.value !== '');
  }

  // Находит последнюю заполненную строку.
  findLastFilledRow() {
    return Math.floor(
      this.findLastFilledIndex() / gameBoard.columns
    );
  }

  // Сдвигает заполненные строки вверх.
  moveRows(emptyRows, endRow) {
    let shift = 0;
    for (let row = 0; row <= endRow; row++) {
      if (emptyRows.includes(row)) {
        shift++;
        continue;
      }
      if (!shift) continue;
      gameBoard.cells
        .slice(row * gameBoard.columns, (row + 1) * gameBoard.columns)
        .forEach((cell, column) => {
          const target = gameBoard.cells[(row - shift) * gameBoard.columns + column];
          this.setCell(target, cell.dataset.value);
          this.clearCell(cell);
        });
    }
  }

  // Возвращает значения всех непустых клеток.
  countValues() {
    return gameBoard.cells
      .filter(cell => cell.dataset.value !== '')
      .map(cell => cell.dataset.value);
  }

  // Добавляет на поле копии оставшихся чисел.

  addOptionListener() {
    const btnOption = document.querySelector('.btn-option');
    btnOption.classList.remove('btn-rotate');
    btnOption.classList.add('btn-plus');
    btnOption.textContent = '+';
    const counter = document.createElement('span');
    counter.className = 'plus-count';
    counter.textContent = this.plusCount;
    btnOption.appendChild(counter);
    btnOption.onclick = () => {
      this.btnPlus();
    };
  }

  btnPlus() {
    if(this.plusCount <= 0) return;
    const notEmptyCells = this.countValues();
    const count = notEmptyCells.length;
    const startFillIndex = this.findLastFilledIndex() + 1;
    for(let i = startFillIndex; i < startFillIndex + count; i++) {
      if(i >= gameBoard.cells.length) break;
      const randomIndex = Math.floor(Math.random() * notEmptyCells.length);
      const randomNumber = notEmptyCells[randomIndex];
      notEmptyCells.splice(randomIndex, 1);
      this.setCell(gameBoard.cells[i], randomNumber);
      gameBoard.cells[i].className = 'cell cellGameB';
    }
    this.plusCount--;
    const counter = document.querySelector('.plus-count');
    counter.textContent = this.plusCount;
    this.checkGameOver();
  }
}

export const gameB = new GameB();