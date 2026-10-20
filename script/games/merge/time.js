export class Time {
  constructor(string) {
    this.timeElement = document.querySelector('.time');
    this.digits = this.timeElement.querySelectorAll('.time-digit');
    this.startTime = this.split(string);
    this.time = this.startTime;
    this.timer = null;
    this.onStop = null;
    this.render();
  }

  split(string) {
    const [minutes, seconds] = string.split(':').map(Number);
    return minutes * 60 + seconds;
  }

  formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const min = minutes < 10 ? '0' + minutes : String(minutes);
    const sec = seconds < 10 ? '0' + seconds : String(seconds);
    return min + sec;
  }

  render() {
    const value = this.formatTime(this.time);
    this.digits.forEach((digit, index) => {
      digit.textContent = value[index];
    });
  }

  start() {
    if(this.timer) return;
    this.render();
    this.timer = setInterval(() => {
      if(this.time > 0) {
        this.time--;
        this.render();
      } else {
        this.stop();
      }
    }, 1000);
  }

  // Просто останавливает таймер.
  // Игра НЕ заканчивается.
  pause() {
    clearInterval(this.timer);
    this.timer = null;
  }

  // Конец таймера = конец игры.
  stop() {
    clearInterval(this.timer);
    this.timer = null;
    if(this.onStop) {
      this.onStop();
    }
  }

  reset() {
    clearInterval(this.timer);
    this.timer = null;
    this.time = this.startTime;
    this.render();
  }

  addTime(seconds) {
    this.time += seconds;
    this.render();
  }
}