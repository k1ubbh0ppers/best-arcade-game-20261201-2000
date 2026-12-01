// Starlight Skiff — the HUD and the screens: score at the top, wave at the
// left, lives at the right, and the title / pause / game-over overlays.
// Everything is drawn on the canvas so screenshots show the whole game.
function centre(ctx, text, y, size, color, font) {
  ctx.fillStyle = color;
  ctx.font = font ?? ('bold ' + size + 'px "Segoe UI", Arial, sans-serif');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 480, y);
}

function drawMiniSkiff(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#19d3ff';
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.lineTo(5, 2);
  ctx.lineTo(3, 7);
  ctx.lineTo(-3, 7);
  ctx.lineTo(-5, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff5e7a';
  ctx.beginPath();
  ctx.moveTo(-3, 1);
  ctx.lineTo(-11, 8);
  ctx.lineTo(-7, 1);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(3, 1);
  ctx.lineTo(11, 8);
  ctx.lineTo(7, 1);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawHud(ctx, game, wave) {
  ctx.textBaseline = 'middle';
  // Score, big and centred at the top.
  ctx.fillStyle = '#eaf6ff';
  ctx.font = 'bold 34px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(game.score).padStart(6, '0'), 480, 30);
  ctx.fillStyle = '#7f93c9';
  ctx.font = 'bold 11px "Segoe UI", Arial, sans-serif';
  ctx.fillText('S C O R E', 480, 54);
  // Wave, top left.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 22px "Segoe UI", Arial, sans-serif';
  ctx.fillText('WAVE ' + wave, 22, 30);
  ctx.fillStyle = '#7f93c9';
  ctx.font = 'bold 11px "Segoe UI", Arial, sans-serif';
  ctx.fillText('SHARDS ' + game.collected, 22, 54);
  // Lives, top right, as little skiffs.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ff5e7a';
  ctx.font = 'bold 11px "Segoe UI", Arial, sans-serif';
  ctx.fillText('L I V E S', 938, 54);
  for (let i = 0; i < Math.max(0, game.lives); i++) {
    drawMiniSkiff(ctx, 918 - i * 28, 30, 1);
  }
  // Combo multiplier, under the score when it is live.
  if (game.multiplier > 1 && game.state === 'playing') {
    ctx.textAlign = 'center';
    ctx.fillStyle = game.multiplier >= 5 ? '#ff9d5c' : '#46e8ff';
    ctx.font = 'bold 20px "Segoe UI", Arial, sans-serif';
    ctx.fillText('COMBO x' + game.multiplier, 480, 82);
    ctx.fillStyle = 'rgba(70,232,255,0.5)';
    ctx.fillRect(480 - 46, 96, 92 * (game.comboTimer / 2.5), 4);
  }
}

export function drawTitleScreen(ctx, W, H, best) {
  ctx.fillStyle = 'rgba(5,6,15,0.62)';
  ctx.fillRect(0, 0, W, H);
  centre(ctx, 'STARLIGHT', 168, 64, '#46e8ff');
  centre(ctx, 'SKIFF', 232, 64, '#ffd75e');
  centre(ctx, 'Scoop the falling star-shards. Thread the asteroids.', 300, 20, '#cfe6ff');
  centre(ctx, 'Near misses pay. Combos pay more. Three lives. Good luck, pilot.', 330, 20, '#cfe6ff');
  centre(ctx, 'ARROWS / WASD or MOUSE to fly  —  P pause  —  R restart', 392, 17, '#7f93c9');
  if (best > 0) centre(ctx, 'BEST  ' + best, 436, 18, '#ffd75e');
  // A pulsing start prompt.
  const pulse = 0.65 + 0.35 * Math.sin(performance.now() / 280);
  ctx.globalAlpha = pulse;
  centre(ctx, 'PRESS ENTER OR CLICK TO LAUNCH', 500, 24, '#ffffff');
  ctx.globalAlpha = 1;
  centre(ctx, 'cyan 10  ·  gold 25  ·  nova 50      near miss +25 x combo', 556, 15, '#5f729f');
}

export function drawPauseScreen(ctx, W, H) {
  ctx.fillStyle = 'rgba(5,6,15,0.55)';
  ctx.fillRect(0, 0, W, H);
  centre(ctx, 'PAUSED', 300, 52, '#eaf6ff');
  centre(ctx, 'Press P to keep flying', 356, 18, '#7f93c9');
}

export function drawGameOverScreen(ctx, W, H, game) {
  ctx.fillStyle = 'rgba(5,6,15,0.72)';
  ctx.fillRect(0, 0, W, H);
  centre(ctx, 'GAME OVER', 190, 60, '#ff5e7a');
  centre(ctx, game.overReason || 'The skiff is down', 252, 20, '#cfe6ff');
  centre(ctx, 'FINAL SCORE', 316, 15, '#7f93c9');
  centre(ctx, String(game.score), 362, 56, '#ffffff');
  centre(ctx, 'BEST  ' + game.best + '      WAVE REACHED  ' + game.waveReached, 424, 18, '#ffd75e');
  centre(ctx, 'SHARDS SCOOPED  ' + game.collected, 456, 18, '#7f93c9');
  const pulse = 0.65 + 0.35 * Math.sin(performance.now() / 280);
  ctx.globalAlpha = pulse;
  centre(ctx, 'PRESS R TO FLY AGAIN', 520, 22, '#ffffff');
  ctx.globalAlpha = 1;
}
