import { gameBoard } from './board.js';

class Welcome {
  constructor() {
    this.screen = document.querySelector('.welcome-screen');
  }

  show() {
    gameBoard.reset();
    this.screen.style.display = 'flex';
  }

  hide() {
    this.screen.style.display = 'none';
  }

  onGameSelect(callback) {
    this.screen.addEventListener('click', e => {
      const btnGame = e.target.closest('.game-selection');
      if(!btnGame) return;
      const gameName = btnGame.dataset.game;
      this.hide();
      callback(gameName);
    });
  }
}

export const welcome = new Welcome();