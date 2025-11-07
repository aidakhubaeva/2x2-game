
const timeElement = document.querySelector('.time');

function timeSplit(string) {
  const [minutes, seconds] = string.split(':').map(Number);
  return minutes * 60 + seconds;
}

function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const min = minutes < 10 ? '0' + minutes : minutes;
    const sec = seconds < 10 ? '0' + seconds : seconds;
    return min + ':' + sec;
}

const timeText = timeElement.textContent;
let time = timeSplit(timeText);

const timer = setInterval(() => {
  if(time > 0) {
     time -= 1;
     timeElement.textContent = formatTime(time);
  }else{
    clearInterval(timer)
  }
}, 1000);



