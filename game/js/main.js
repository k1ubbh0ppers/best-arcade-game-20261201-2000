// Starlight Skiff — entry point: boot, the frame loop, the state machine
// (title / playing / paused / game over), keyboard + mouse input, and the
// ?shot= demo presets used to photograph real game states.
import { createSkiff } from './skiff.js';
import { createShardField } from './shards.js';
import { createRockField } from './asteroids.js';
import { createWaveDirector } from './waves.js';
import { drawHud, drawTitleScreen, drawPauseScreen, drawGameOverScreen } from './hud.js';
import { createStarfield } from './starfield.js';
import { createBurstLayer } from './particles.js';
import { createSynth } from './audio.js';

const canvas = document.getElementById('screen');
const ctx = canvas.getContext('2d');
const W = canvas.width;
const H = canvas.height;

const synth = createSynth();
const stars = createStarfield(W, H);
const bursts = createBurstLayer();
const skiff = createSkiff(W, H);
const shards = createShardField(W, H);
const rocks = createRockField(W, H);
const waves = createWaveDirector();

const game = {
  state: 'title', // title | playing | paused | over
  score: 0,
  best: 0,
  lives: 3,
  combo: 0,
  comboTimer: 0,
  multiplier: 1,
  collected: 0,
  elapsed: 0,
  waveReached: 1,
  shake: 0,
  flash: 0,
  overReason: '',
};

const keys = new Set();
let mouseX = W / 2;
let mouseY = H - 120;
let mouseActive = false;

function startRun() {
  game.state = 'playing';
  game.score = 0;
  game.lives = 3;
  game.combo = 0;
  game.comboTimer = 0;
  game.multiplier = 1;
  game.collected = 0;
  game.elapsed = 0;
  game.waveReached = 1;
  game.shake = 0;
  game.flash = 0;
  game.overReason = '';
  skiff.reset(W / 2, H - 110);
  shards.clear();
  rocks.clear();
  bursts.clear();
  waves.reset();
}

function loseLife(reason) {
  if (skiff.invulnerable > 0 || game.state !== 'playing') return;
  game.lives -= 1;
  game.combo = 0;
  game.multiplier = 1;
  game.comboTimer = 0;
  game.shake = 14;
  game.flash = 0.55;
  game.overReason = reason;
  bursts.explosion(skiff.x, skiff.y);
  synth.crash();
  if (game.lives <= 0) {
    game.state = 'over';
    if (game.score > game.best) game.best = game.score;
  } else {
    skiff.invulnerable = 2.2;
  }
}

function collectShard(shard) {
  game.combo += 1;
  game.comboTimer = 2.5;
  game.multiplier = Math.min(1 + Math.floor(game.combo / 4), 8);
  const value = shard.value * game.multiplier;
  game.score += value;
  game.collected += 1;
  bursts.sparkle(shard.x, shard.y, shard.color);
  bursts.popup(shard.x, shard.y - 12, '+' + value, shard.color);
  synth.pickup(game.combo);
  if (waves.checkWaveUp(game.collected, game.elapsed)) {
    bursts.popup(W / 2, H * 0.32, 'WAVE ' + waves.number + ' — FASTER!', '#ffd75e');
    synth.waveUp();
  }
}

function nearMiss(rock) {
  const bonus = 25 * game.multiplier;
  game.score += bonus;
  bursts.popup(rock.x, rock.y + 18, 'NEAR MISS +' + bonus, '#ff9d5c');
  synth.nearMiss();
}

function step(dt) {
  stars.drift(dt);
  bursts.step(dt);
  if (game.state !== 'playing') return;
  game.elapsed += dt;
  if (game.comboTimer > 0) {
    game.comboTimer -= dt;
    if (game.comboTimer <= 0) {
      game.combo = 0;
      game.multiplier = 1;
    }
  }
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 30);
  if (game.flash > 0) game.flash = Math.max(0, game.flash - dt * 1.8);

  const steer = {
    left: keys.has('ArrowLeft') || keys.has('a') || keys.has('A'),
    right: keys.has('ArrowRight') || keys.has('d') || keys.has('D'),
    up: keys.has('ArrowUp') || keys.has('w') || keys.has('W'),
    down: keys.has('ArrowDown') || keys.has('s') || keys.has('S'),
  };
  skiff.steer(dt, steer, mouseActive ? { x: mouseX, y: mouseY } : null);

  waves.direct(dt, shards, rocks);
  game.waveReached = waves.number;
  shards.step(dt, waves.fallSpeed);
  rocks.step(dt, waves.fallSpeed);

  for (const shard of shards.pickupsWithin(skiff.x, skiff.y, skiff.catchRadius)) {
    shards.remove(shard);
    collectShard(shard);
  }
  for (const rock of rocks.hitsWithin(skiff.x, skiff.y, skiff.hitRadius)) {
    rocks.remove(rock);
    loseLife('Clipped by an asteroid');
    if (game.state !== 'playing') break;
  }
  for (const rock of rocks.nearMisses(skiff.x, skiff.y)) {
    nearMiss(rock);
  }
}

function render() {
  ctx.save();
  if (game.shake > 0) {
    ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
  }
  ctx.fillStyle = '#05060f';
  ctx.fillRect(-20, -20, W + 40, H + 40);
  stars.draw(ctx);
  shards.draw(ctx);
  rocks.draw(ctx);
  if (game.state === 'playing' || game.state === 'paused') skiff.draw(ctx);
  bursts.draw(ctx);
  drawHud(ctx, game, waves.number);
  if (game.state === 'title') drawTitleScreen(ctx, W, H, game.best);
  if (game.state === 'paused') drawPauseScreen(ctx, W, H);
  if (game.state === 'over') drawGameOverScreen(ctx, W, H, game);
  if (game.flash > 0) {
    ctx.fillStyle = 'rgba(255,70,60,' + (game.flash * 0.5).toFixed(3) + ')';
    ctx.fillRect(-20, -20, W + 40, H + 40);
  }
  ctx.restore();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  step(dt);
  render();
  requestAnimationFrame(frame);
}

// ---- input ----
window.addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
  keys.add(e.key);
  if (e.key === 'm' || e.key === 'M') synth.toggleMute();
  if (e.key === 'p' || e.key === 'P') {
    if (game.state === 'playing') game.state = 'paused';
    else if (game.state === 'paused') game.state = 'playing';
  }
  if ((e.key === 'r' || e.key === 'R' || e.key === 'Enter' || e.key === ' ') &&
      (game.state === 'title' || game.state === 'over')) {
    startRun();
  }
  if (e.key === 'r' || e.key === 'R') {
    if (game.state === 'paused') startRun();
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.key));
canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  mouseX = (e.clientX - r.left) * (W / r.width);
  mouseY = (e.clientY - r.top) * (H / r.height);
  mouseActive = true;
});
canvas.addEventListener('mousedown', () => {
  if (game.state === 'title' || game.state === 'over') startRun();
});

// ---- screenshot presets: real states of the live game, chosen by ?shot= ----
// shot=title (default) | shot=wave (mid-run, wave 4) | shot=over (game over)
function applyShotPreset() {
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot === 'wave') {
    startRun();
    game.score = 2470;
    game.lives = 2;
    game.combo = 11;
    game.multiplier = 3;
    game.comboTimer = 2.2;
    game.collected = 63;
    game.elapsed = 96;
    waves.number = 4;
    waves.fallSpeed = 235;
    shards.seedScene(9, 3);
    rocks.seedScene(7);
    bursts.popup(W / 2, H * 0.32, 'WAVE 4 — FASTER!', '#ffd75e');
  } else if (shot === 'over') {
    startRun();
    game.score = 3120;
    game.best = 3120;
    game.lives = 0;
    game.collected = 41;
    game.waveReached = 3;
    waves.number = 3;
    game.overReason = 'Clipped by an asteroid';
    game.state = 'over';
    bursts.explosion(W / 2, H - 110);
  }
}

applyShotPreset();
requestAnimationFrame(frame);
