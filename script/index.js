import { gameManager } from './games/general/manager.js';

gameManager.init();

const loadingScreen = document.querySelector('.loading-screen');

setTimeout(() => {
  loadingScreen.style.display = 'none';
}, 1500);