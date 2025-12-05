const gameOverScreen = document.getElementById("gameOverScreen");
const finalMessage = document.getElementById("finalMessage");
const finalScore = document.getElementById("finalScore");
const restartBtn = document.getElementById("restartBtn");
const startScreen = document.getElementById("startScreen");
const startBtn = document.getElementById("startBtn");
const bestScore = document.getElementById("prevBestScore");
const bestTime = document.getElementById("bestTime");
/** @type {HTMLCanvasElement} */
const canvas = document.getElementById("canvas");
/** @type {CanvasRenderingContext2D} */
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
let gameSounds = {
  gameOverSound: new Audio("game-over-deep-male-voice-clip-352695.mp3")
}
let gameOver = false;
let score = 0;
let highestScore = 0;
let time = 1;
let highestTime = 0;
let enemySpeed = 2;
let level = 0;
let levelColors = ["green", "gray", "orange", "blue", "magenta","red", "crimson"];
class Player {
  constructor(x, y, radius, color) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.color = color;
  }
  draw() {
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  update() {
    if (this.x - this.radius < 0) {
      this.x = 0 + this.radius;
    }
    if (this.x + this.radius > canvas.width) {
      this.x = canvas.width - this.radius;
    }
  }
}

// let isDragging = false;
let movePlayerRight = false;
let movePlayerLeft = false;
const player = new Player(canvas.width - 600, canvas.height - 100, 25, "blue");
window.addEventListener("keypress", (e) => {
  if (e.key === "a") {
    movePlayerLeft = true;
  }
  if (e.key === "d") {
    movePlayerRight = true;
  }
});
window.addEventListener("keyup", (e) => {
  if (e.key === "a") {
    movePlayerLeft = false;
  }
  if (e.key === "d") {
    movePlayerRight = false;
  }
});
restartBtn.addEventListener("click", () => {
  clearInterval(enemySpawnIntervalID);
  clearInterval(coinSpawnIntervalID);
  clearInterval(timeIntervalID);
  score = 0;
  enemiesArray = [];
  coinsArray = [];
  spawnEnemies();
  spawnCoins();
  difficultyHandler();
  enemySpeed = 2;
  gameOver = false;
  movePlayerLeft = false;
  movePlayerRight = false;
  animationID = requestAnimationFrame(loop);
  time = 0;
  level = 0;
  gameOverScreen.style.display = "none";
});
class Coin {
  constructor(x, y, radius, color) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.color = color;
    this.vy = enemySpeed;
  }
  draw() {
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  update() {
    this.y += this.vy;
  }
}
class Enemy {
  constructor(x, y, width, color) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.vy = enemySpeed;
    this.height = 30;
    this.width = width;
  }
  draw() {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.strokeStyle = "cyan";
    ctx.strokeRect(this.x, this.y, this.width, this.height);
    ctx.lineWidth = 3;
  }
  update(player) {
    this.y += this.vy;
    let closestX = player.x;
    let closestY = player.y;
    if (player.x > this.x + this.width) {
      closestX = this.x + this.width;
    }
    if (player.x < this.x) {
      closestX = this.x;
    }
    if (player.y > this.y + this.height) {
      closestY = this.y + this.height;
    }
    if (player.y < this.y) {
      closestY = this.y;
    }
    let dx = closestX - player.x;
    let dy = closestY - player.y;
    let distance = Math.hypot(dx, dy);
    if (distance < player.radius) {
      gameOver = true;
    }
  }
}
let timeIntervalID;
function difficultyHandler() {
  timeIntervalID = setInterval(() => {
    time++;
    if (time % 5 === 0) {
      // increase enemy speed every 10 seconds
      enemySpeed += 0.5;
      enemiesArray.forEach((enemy) => {
        enemy.vy = enemySpeed;
      });
      coinsArray.forEach((coin) => {
        coin.vy = enemySpeed;
      });
    }
    if (time % 15 === 0) {
      if (level < levelColors.length - 1) {
        level += 1;
      }
    }
  }, 1000);
}
difficultyHandler();
let coinsArray = [];
function getCorrectCoinSpawnX() {
  while (true) {
    let isSafeToSpawn = true
    let randomX = Math.random() * (canvas.width - 150);
      for (let j = 0; j < enemiesArray.length; j++) {
        if (randomX  >= enemiesArray[j].x - 10  && randomX <= enemiesArray[j].x + enemiesArray[j].width + 10) {
          isSafeToSpawn = false
          break
        }
      }
      if(isSafeToSpawn){
        return randomX
      }
    }
}
function spawnCoins() {
  coinSpawnIntervalID = setInterval(() => {
    let coinY;
    coinY = -20;
    let correctCoinX = getCorrectCoinSpawnX();
    let coinRadius = 10;
    coinsArray.push(new Coin(correctCoinX, coinY, coinRadius, "black"));
  }, 400);
}
spawnCoins();
let enemiesArray = [];

function spawnEnemies() {
  enemySpawnIntervalID = setInterval(() => {
    let enemyX;
    let enemyY;
    enemyX =  Math.random() * (canvas.width - 150);
    enemyY = -80;
    let enemyWidth = Math.random() * 150 + 100;
    let enemyColor;
    if (level < levelColors.length) {
      enemyColor = levelColors[level];
    }
    enemiesArray.push(new Enemy(enemyX, enemyY, enemyWidth, enemyColor));
  }, 450);
}
spawnEnemies();
let animationID;
function loop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = enemiesArray.length - 1; i >= 0; i--) {
    let enemy = enemiesArray[i];
    enemy.update(player);
    enemy.draw();
    if (enemy.y + enemy.height > canvas.height + 40) {
      enemiesArray.splice(i, 1);
    }
  }
  for (let i = coinsArray.length - 1; i >= 0; i--) {
    let coin = coinsArray[i];
    coin.draw();
    coin.update();
    if (coin.y - coin.radius > canvas.height + 40) {
      coinsArray.splice(i, 1);
    }
    let dx = player.x - coin.x;
    let dy = player.y - coin.y;
    let distance = Math.hypot(dx, dy);
    if (distance < player.radius + coin.radius) {
      score++;
      coinsArray.splice(i, 1);
    }
  }
  if (movePlayerRight) {
    player.x += 8;
  }
  if (movePlayerLeft) {
    player.x -= 8;
  }
  ctx.fillStyle = "blue";
  ctx.font = "30px Arial";
  ctx.fillText("Score: " + score, 60, 40);
  ctx.fillStyle = "red";
  ctx.font = "30px Arial";
  ctx.fillText("Time: " + time, canvas.width - 200, 40);
  player.draw();
  player.update();
  if (gameOver) {
    // gameSounds.gameOverSound.currentTime = 0;
    // gameSounds.gameOverSound.play()
    cancelAnimationFrame(animationID);
    gameOverScreen.style.display = "flex";
    if (score > highestScore) {
      highestScore = score;
    }
    if (time > highestTime) {
      highestTime = time;
    }
    bestScore.textContent = "Highest Score: " + highestScore;
    finalScore.textContent = "Score: " + score;
    bestTime.textContent = "Highest Time: " + highestTime + " seconds";
    clearInterval(enemySpawnIntervalID);
    clearInterval(coinSpawnIntervalID);
    clearInterval(timeIntervalID);
    return;
  }
  animationID = requestAnimationFrame(loop);
}
loop();
