import { gameBoard } from './board.js';
import { gameStats } from './stats.js';
import { Modal } from './modal.js';
import { effects } from './effects.js';
import { welcome } from './welcome.js';
import { gameA } from '../merge/gameA.js';
import { gameB } from '../numberMath/gameB.js';

class GameManager {
  constructor() {
    this.templateStart = document.querySelector('#description-start');
    this.templateOver = document.querySelector('#game-over');
    this.games = {
      merge: gameA,
      numberMath: gameB
    };
  }

  init() {
    welcome.onGameSelect(gameName => {
      this.selectGame(gameName);
    });
  }

  async selectGame(gameName) {
    gameBoard.currentGame = gameName;
    welcome.hide();
    const description = await gameBoard.getGameText(gameName, 'instruction');
    const modal = new Modal(this.templateStart);
    const modalTextStart = modal.container.querySelector('.modal-text-start');
    const btnClose = modal.container.querySelector('.btn-close');
    modalTextStart.textContent = description;
    modal.open();

    btnClose.addEventListener('click', () => {
      this.startGame(gameName);
    });
  }

  startGame(gameName) {
    const game = this.games[gameName];
    if(!game) return;
    gameBoard.isPaused = false;
    game.start();
    if(gameName === 'merge') {
      game.time.onStop = () => {
        this.finishGame(gameName, 'gameOver');
      };

      gameBoard.onPause = () => {
        game.time.pause();
      };

      gameBoard.onResume = () => {
        game.time.start();
      };

      game.time.start();
    }

    if(gameName === 'numberMath') {
      gameBoard.onPause = null;
      gameBoard.onResume = null;
      game.onStop = result => {
        this.finishGame(gameName, result);
      };
    }
  }

  async finishGame(gameName, result) {
    const isBest = gameStats.saveScore(gameName, gameBoard.totalScore);
    const bestScore = gameStats.getBestScore(gameName);
    let textName;

    if(isBest) textName = 'bestScore';
    else if(gameName === 'merge') textName = 'gameOver';
    else if(result === 'win') textName = 'win';
    else textName = 'lose';

    const text = await gameBoard.getGameText(gameName, textName);
    this.openGameOverModal(text, gameBoard.totalScore, bestScore, isBest);
  }

    openGameOverModal(text, score, bestScore, isBest = false) {
    const modalOver = new Modal(this.templateOver);
    const modalTextOver = modalOver.container.querySelector('.modal-text-over');
    const modalScore = modalOver.container.querySelector('.modal-score');
    const modalBestScore = modalOver.container.querySelector('.modal-best-score');
    const btnPlay = modalOver.container.querySelector('.btn-restart');
    const btnWelcome = modalOver.container.querySelector('.btn-welcome');

    modalTextOver.textContent = text;
    if(isBest) {
        modalScore.textContent = score;
        modalBestScore.style.display = 'none';
    }else{
        modalScore.textContent = `Твой счёт: ${score}`;
        modalBestScore.textContent = `Лучший счёт: ${bestScore}`;
    }
    modalOver.open();
    btnPlay.addEventListener('click', () => {
        modalOver.container.style.display = 'none';
        document.body.classList.remove('modal-open');
        this.startGame(gameBoard.currentGame);
    });

    btnWelcome.addEventListener('click', () => {
      modalOver.container.style.display = 'none';
      document.body.classList.remove('modal-open');

      gameBoard.goWelcome();
    });
    
    if(isBest) {
      requestAnimationFrame(() => {
        effects.celebrate(modalScore);
      });
    }
  }
}

export const gameManager = new GameManager();