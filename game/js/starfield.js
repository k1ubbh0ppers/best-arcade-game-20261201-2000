// Starlight Skiff — the backdrop: three layers of drifting stars plus a
// slow violet nebula wash, so the playfield always feels like deep space.
export function createStarfield(playW, playH) {
  const layers = [];
  const counts = [70, 45, 22];
  const speeds = [12, 30, 62];
  for (let l = 0; l < 3; l++) {
    const stars = [];
    for (let i = 0; i < counts[l]; i++) {
      stars.push({
        x: Math.random() * playW,
        y: Math.random() * playH,
        r: 0.6 + l * 0.7 + Math.random() * 0.8,
        tw: Math.random() * Math.PI * 2,
      });
    }
    layers.push({ stars, speed: speeds[l] });
  }

  return {
    drift(dt) {
      for (const layer of layers) {
        for (const s of layer.stars) {
          s.y += layer.speed * dt;
          s.tw += dt * 2;
          if (s.y > playH + 4) {
            s.y = -4;
            s.x = Math.random() * playW;
          }
        }
      }
    },

    draw(ctx) {
      // Nebula wash.
      const neb = ctx.createRadialGradient(
        playW * 0.72, playH * 0.2, 40,
        playW * 0.72, playH * 0.2, playW * 0.62,
      );
      neb.addColorStop(0, 'rgba(88, 60, 180, 0.16)');
      neb.addColorStop(1, 'rgba(88, 60, 180, 0)');
      ctx.fillStyle = neb;
      ctx.fillRect(0, 0, playW, playH);
      const neb2 = ctx.createRadialGradient(
        playW * 0.18, playH * 0.85, 30,
        playW * 0.18, playH * 0.85, playW * 0.5,
      );
      neb2.addColorStop(0, 'rgba(20, 120, 160, 0.13)');
      neb2.addColorStop(1, 'rgba(20, 120, 160, 0)');
      ctx.fillStyle = neb2;
      ctx.fillRect(0, 0, playW, playH);
      for (const layer of layers) {
        for (const s of layer.stars) {
          ctx.globalAlpha = 0.45 + 0.4 * Math.sin(s.tw);
          ctx.fillStyle = '#dfeaff';
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    },
  };
}
