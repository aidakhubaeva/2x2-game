const sectionGame = document.querySelector('.game-section');
const scoreElement = document.querySelector('.score');
const bonusElement = document.querySelector('.ball');

let totalScore = 1000;
scoreElement.textContent = totalScore;

const COLUMNS = 9;
const ROWS = 9;

const numbers = [1, 2, 4];
const cells = [];

const OFFSETS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1]
];

function chekEmptyCells() {
  const emptyCells = cells.filter(cell => cell.dataset.value === '');
  const totalEmpty = emptyCells.length;
  if(totalEmpty > (COLUMNS *ROWS) / 2) {
    dropNewCells();
  };
};

function dropNewCells(){
  const topRowCells = cells.slice(0, COLUMNS);

  topRowCells.forEach((cell, index) => {
    setTimeout(() => {
      const randomValue = numbers[Math.floor(Math.random() * numbers.length)];
      cell.dataset.value = randomValue;
      cell.className = `cell cell-${randomValue}`;
      setTimeout(() => {
        graviti();
      }, 0)

    }, index * 100);
  });
};


async function graviti() {
  const columnPromises = [];

  for (let col = 0; col < COLUMNS; col++) {
    columnPromises.push(gravitiColumn(col));
  }

  await Promise.all(columnPromises);
}

// отдельная функция для одной колонки
async function gravitiColumn(col) {
  for (let row = ROWS - 2; row >= 0; row--) {
    let index = row * COLUMNS + col;
    let cell = cells[index];
    let value = cell.dataset.value;
    if (value === '') continue;

    let belowRow = row + 1;
    while (belowRow < ROWS) {
      const belowIndex = belowRow * COLUMNS + col;
      const belowCell = cells[belowIndex];

      if (belowCell.dataset.value === '') {
        cell.classList.add('fall');
        await new Promise(r => setTimeout(r, 150));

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


function createElement() {
  for(let i = 0; i < COLUMNS*ROWS; i++) {
  const cell = document.createElement('div');
  cell.className = 'cell';

  const randomIndex = Math.floor(Math.random() * numbers.length);
  const randomNumber = numbers[randomIndex];

  cell.classList.add(`cell-${randomNumber}`);
  cell.dataset.value = randomNumber;

  cells.push(cell);
  sectionGame.appendChild(cell);
  
  }
};

function toCoords(index) {
  const row = Math.floor(index / COLUMNS);
  const col = index % COLUMNS;
  return {row, col};
}

function dft(cell, value, visible, result) {
  if(visible.has(cell)) return;
      visible.add(cell);
      result.push(cell);

      const index = cells.indexOf(cell);
      const coords = toCoords(index);

      const neighborn = findNeighborn(coords, value); 
      neighborn.forEach(nCell => {
        dft(nCell, value, visible, result);
      });
};

function isInside(row, col) {
  return row >= 0 && row < ROWS && col >= 0 && col < COLUMNS; 
};

function findNeighborn(coords, value) {
  const neighborn = [];
    for(const[dRow, dCol] of OFFSETS) {
      const nRow = dRow + coords.row;
      const nCol = dCol + coords.col;

      if(!isInside(nRow, nCol)) continue;
      const nIndex = nRow * COLUMNS + nCol;
      const nCell = cells[nIndex];

      if(Number(nCell.dataset.value) !== value) continue;
        neighborn.push(nCell);
    }
    return neighborn;
};

function clickCell() {
  sectionGame.addEventListener('click', event => {

      const cell = event.target.closest('.cell');
      const index = cells.indexOf(cell);
      console.log(`Индекс: ${index}`, toCoords(index));
      if(!cell) return;
      const value = Number(cell.dataset.value);
      const visible = new Set;
      const result = [];

      dft(cell, value, visible, result);
      const newValue = value * 2;

      if(result.length > 1) {

      cell.classList.remove(`cell-${value}`);
      cell.classList.add((`cell-${newValue}`));
      cell.dataset.value = newValue;

      const points = result.length * value;
      totalScore += points;
      scoreElement.firstChild.textContent = totalScore;

      bonusElement.textContent = `+${points}`;
      bonusElement.classList.add('show');
      setTimeout(() => {
        bonusElement.classList.remove('show');
        bonusElement.textContent = '';
      }, 3000);

    result.forEach(el => {
      if (el === cell) return;
      el.classList.remove(`cell-${value}`);
      el.dataset.value = '';
    });
    graviti()
    chekEmptyCells();
  }
});  
};


function rotateValues90() {
  const n = ROWS;
  const matrix = Array.from({ length: n }, (_, r) =>
    cells.slice(r * n, (r + 1) * n).map(c => c.dataset.value)
  );

  const rotated = Array.from({ length: n }, () => Array(n).fill(''));

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      rotated[j][n - 1 - i] = matrix[i][j];
    }
  }

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const idx = i * n + j;
      const cell = cells[idx];
      const value = rotated[i][j];ёёё
      cell.className = 'cell';
      cell.dataset.value = value;
      if (value !== '') {
        cell.classList.add(`cell-${value}`);
      }
    }
  }
}

const btnRotate = document.querySelector('.btn-rotate');
const btnRestart = document.querySelector('.btn-restart');

let rotation = 0;

btnRotate.addEventListener('click', () => {
  rotation += 90;

  sectionGame.style.transition = 'transform 0.4s ease';
  sectionGame.style.transform = `rotate(${rotation}deg)`;

  sectionGame.querySelectorAll('.cell').forEach(cell => {
    cell.style.transition = 'transform 0.4s ease';
    cell.style.transform = `rotate(${-rotation}deg)`;
  });

  sectionGame.addEventListener('transitionend', function handler() {
    sectionGame.removeEventListener('transitionend', handler);

    sectionGame.style.transition = 'none';
    sectionGame.style.transform = 'none';

    sectionGame.querySelectorAll('.cell').forEach(cell => {
      cell.style.transition = 'none';
      cell.style.transform = 'none';
    });

    rotateValues90();
    graviti();

    rotation = 0;
  });
});



clickCell();
createElement();