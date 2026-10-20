
import { gameBoard } from '../general/board.js';
import { Time } from './time.js';

class GameA {
  constructor() {
    this.numbers = [1, 2, 4];
    this.btnRotate = document.querySelector('.btn-option');
    this.rotation = 0;
    this.time = new Time('10:00');
    this.matches = 0; 
    this.listenerController = null;
  }

  start() {
    this.stop();
    this.listenerController = new AbortController();
    const time = document.querySelector('.time-round');
    const header = document.querySelector('.header');
    gameBoard.resetScore();
    time.style.display = 'flex';
    header.style.gridTemplateColumns = '';
    this.btnRotate.textContent = '↻';
    this.time.reset();
    this.matches = 0;
    this.fillGameA();
    this.clickCell();
    this.addOptionListener()
  }

  stop() {
    this.listenerController?.abort();
    this.listenerController = null;
    this.time.reset();
  }

  getRandomNumber() {
    const randomIndex = Math.floor(Math.random() * this.numbers.length);
    return this.numbers[randomIndex];
  }

  setCell(cell, value) {
    cell.dataset.value = value;
    cell.className = 'cell';
    if (value !== '') cell.classList.add(`cell-${value}`);
  }

  fillGameA() {
    gameBoard.cells.forEach(cell => {
      this.setCell(cell, this.getRandomNumber());
    });
  }

  addMatch() {
    this.matches++;
    if(this.matches === 20) {
      this.time.addTime(60);
      this.matches = 0;
    }
  }

  dropNewCells() {
    const topRowCells = gameBoard.cells.slice(0, gameBoard.columns);
    topRowCells.forEach((cell, index) => {
      setTimeout(() => {
        this.setCell(cell, this.getRandomNumber());
        setTimeout(() => {
          gameBoard.graviti();
        }, 0);
      }, index * 100);
    });
  }

  dft(cell, value, visible, result) {
    if(visible.has(cell)) return;
    visible.add(cell);
    result.push(cell);
    const index = gameBoard.cells.indexOf(cell);
    const coords = gameBoard.toCoords(index);
    const neighborn = gameBoard.findNeighborn(coords, value);
    neighborn.forEach(nCell => {
      this.dft(nCell, value, visible, result);
    });
  }

  clickCell() {
    gameBoard.sectionGame.onclick = event => {
      const cell = event.target.closest('.cell');
      if(!cell || cell.dataset.value === '') return;
      const value = Number(cell.dataset.value);
      const visible = new Set();
      const result = [];
      this.dft(cell, value, visible, result);
      const newValue = value * 2;
      if(result.length > 1) {
        this.setCell(cell, newValue);
        const points = result.length * value;
        gameBoard.addScore(points);
        this.addMatch();
        result.forEach(el => {
          if(el === cell) return;
          this.setCell(el, '');
        });

        gameBoard.graviti();
        if(this.isHalfEmpty) {
          this.dropNewCells();
        }
      }
    };
  }

  get isHalfEmpty() {
    const emptyCells = gameBoard.cells.filter(cell => cell.dataset.value === '');
    return emptyCells.length > (gameBoard.columns * gameBoard.rows) / 2;
  }

  rotateValues90() {
    const oldValues = gameBoard.cells.map(cell => cell.dataset.value);
    gameBoard.cells.forEach((_, index) => {
      const { row, col } = gameBoard.toCoords(index);
      const newRow = col;
      const newCol = gameBoard.columns - 1 - row;
      const newIndex = newRow * gameBoard.columns + newCol;
      const newCell = gameBoard.cells[newIndex];
      const value = oldValues[index];
      this.setCell(newCell, value);
    });
  }

  addOptionListener() {
    const btnOption = document.querySelector('.btn-option');
    btnOption.classList.remove('btn-plus');
    btnOption.classList.add('btn-rotate');
    btnOption.textContent = '↻';
    btnOption.onclick = () => {
      this.rotation += 90;
      gameBoard.sectionGame.style.transition = 'transform 0.4s ease';
      gameBoard.sectionGame.style.transform = `rotate(${this.rotation}deg)`;
      gameBoard.cells.forEach(cell => {
        cell.style.transition = 'transform 0.4s ease';
        cell.style.transform = `rotate(${-this.rotation}deg)`;
      });

      gameBoard.sectionGame.addEventListener('transitionend', () => {
        gameBoard.sectionGame.style.transition = 'none';
        gameBoard.sectionGame.style.transform = 'none';
        gameBoard.cells.forEach(cell => {
          cell.style.transition = 'none';
          cell.style.transform = 'none';
        });

        this.rotateValues90();
        gameBoard.graviti();
        this.rotation = 0;
      }, { once: true });
    };
  }
}

export const gameA = new GameA();