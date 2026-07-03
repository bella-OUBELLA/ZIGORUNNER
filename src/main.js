import { Game } from './Game.js';
import buttonSfxSrc from './assets/button.mp3';
import moneySfxSrc from './assets/money.mp3';
import gameOverSfxSrc from './assets/game over.mp3';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// UI Elements (cached once)
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const scoreEl = document.getElementById('score');
const finalScoreEl = document.getElementById('final-score');

// --- Sound Effects ---
const buttonSfx = new Audio(buttonSfxSrc);
const moneySfx = new Audio(moneySfxSrc);
const gameOverSfx = new Audio(gameOverSfxSrc);

buttonSfx.volume = 0.6;
moneySfx.volume = 0.5;
gameOverSfx.volume = 0.7;

function playSound(sound) {
  sound.currentTime = 0;
  sound.play().catch(() => {}); // Silently ignore autoplay blocks
}

// Handle resize
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

let game;
let lastTime = 0;
let animFrameId = null;

function gameLoop(timestamp) {
  const deltaTime = timestamp - lastTime;
  lastTime = timestamp;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (game && game.isRunning) {
    game.update(deltaTime);
    game.draw(ctx);
    scoreEl.textContent = game.score | 0;
  } else if (game && game.isGameOver) {
    game.draw(ctx);
  }

  animFrameId = requestAnimationFrame(gameLoop);
}

function startGame() {
  playSound(buttonSfx);
  startScreen.classList.add('hidden');
  gameOverScreen.classList.add('hidden');

  if (animFrameId) cancelAnimationFrame(animFrameId);

  game = new Game(canvas.width, canvas.height);
  
  // Pass sound references to the game for collectible/game-over events
  game.onCollect = () => playSound(moneySfx);

  game.onGameOver = (finalScore) => {
    playSound(gameOverSfx);
    finalScoreEl.textContent = finalScore | 0;
    gameOverScreen.classList.remove('hidden');
  };

  lastTime = performance.now();
  animFrameId = requestAnimationFrame(gameLoop);
}

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

// --- Input Handling ---
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    if (game && game.isRunning) {
      game.player.flyUp();
    } else if (!startScreen.classList.contains('hidden') || !gameOverScreen.classList.contains('hidden')) {
      startGame();
    }
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') {
    if (game && game.isRunning) {
      game.player.stopFlying();
    }
  }
});

window.addEventListener('mousedown', () => {
  if (game && game.isRunning) game.player.flyUp();
});

window.addEventListener('mouseup', () => {
  if (game && game.isRunning) game.player.stopFlying();
});

window.addEventListener('touchstart', (e) => {
  e.preventDefault();
  if (game && game.isRunning) {
    game.player.flyUp();
  } else if (!startScreen.classList.contains('hidden') || !gameOverScreen.classList.contains('hidden')) {
    startGame();
  }
}, { passive: false });

window.addEventListener('touchend', (e) => {
  e.preventDefault();
  if (game && game.isRunning) game.player.stopFlying();
}, { passive: false });
