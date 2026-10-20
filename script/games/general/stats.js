class GameStats {
  constructor() {
    this.bestScores = JSON.parse(localStorage.getItem('bestScores')) || {
      merge: 0,
      numberMath: 0
    };
  }

  saveScore(gameName, score) {
    if(score <= this.bestScores[gameName])return false;
    this.bestScores[gameName] = score;
    localStorage.setItem('bestScores',JSON.stringify(this.bestScores));
    return true;
  }

  getBestScore(gameName) {
    return this.bestScores[gameName];
  }
}

export const gameStats = new GameStats();