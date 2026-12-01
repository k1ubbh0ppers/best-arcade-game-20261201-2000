// Starlight Skiff — star-shards: the things you collect. Shards tumble down
// in three flavours: cyan (10 pts, common), gold (25 pts, rarer), and the
// big violet nova shard (50 pts, rare). Each spins and pulses as it falls.
const FLAVOURS = [
  { color: '#46e8ff', value: 10, size: 11, weight: 62 },
  { color: '#ffd75e', value: 25, size: 13, weight: 28 },
  { color: '#c77dff', value: 50, size: 17, weight: 10 },
];

function pickFlavour() {
  const roll = Math.random() * 100;
  let acc = 0;
  for (const f of FLAVOURS) {
    acc += f.weight;
    if (roll < acc) return f;
  }
  return FLAVOURS[0];
}

export function createShardField(playW, playH) {
  const field = {
    shards: [],
    spawnTimer: 0.4,

    clear() {
      this.shards.length = 0;
      this.spawnTimer = 0.4;
    },

    seedScene(count, novas) {
      for (let i = 0; i < count; i++) {
        const f = i < novas ? FLAVOURS[2] : pickFlavour();
        this.shards.push({
          x: 60 + Math.random() * (playW - 120),
          y: 60 + Math.random() * (playH * 0.55),
          vy: 90 + Math.random() * 60,
          spin: Math.random() * Math.PI * 2,
          spinSpeed: (Math.random() - 0.5) * 3,
          pulse: Math.random() * Math.PI * 2,
          color: f.color,
          value: f.value,
          size: f.size,
        });
      }
    },

    step(dt, fallSpeed) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnTimer = 0.55 + Math.random() * 0.5;
        const f = pickFlavour();
        this.shards.push({
          x: 40 + Math.random() * (playW - 80),
          y: -24,
          vy: fallSpeed * (0.55 + Math.random() * 0.45),
          spin: Math.random() * Math.PI * 2,
          spinSpeed: (Math.random() - 0.5) * 3,
          pulse: Math.random() * Math.PI * 2,
          color: f.color,
          value: f.value,
          size: f.size,
        });
      }
      for (const s of this.shards) {
        s.y += s.vy * dt;
        s.spin += s.spinSpeed * dt;
        s.pulse += dt * 5;
      }
      this.shards = this.shards.filter((s) => s.y < playH + 30);
    },

    pickupsWithin(x, y, radius) {
      return this.shards.filter((s) => {
        const dx = s.x - x;
        const dy = s.y - y;
        return dx * dx + dy * dy < (radius + s.size) * (radius + s.size);
      });
    },

    remove(shard) {
      const i = this.shards.indexOf(shard);
      if (i >= 0) this.shards.splice(i, 1);
    },

    draw(ctx) {
      for (const s of this.shards) {
        const glow = 0.75 + 0.25 * Math.sin(s.pulse);
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.spin);
        ctx.globalAlpha = glow;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 14;
        ctx.fillStyle = s.color;
        // A four-point star diamond.
        ctx.beginPath();
        ctx.moveTo(0, -s.size);
        ctx.lineTo(s.size * 0.42, -s.size * 0.42);
        ctx.lineTo(s.size, 0);
        ctx.lineTo(s.size * 0.42, s.size * 0.42);
        ctx.lineTo(0, s.size);
        ctx.lineTo(-s.size * 0.42, s.size * 0.42);
        ctx.lineTo(-s.size, 0);
        ctx.lineTo(-s.size * 0.42, -s.size * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.beginPath();
        ctx.arc(0, 0, s.size * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    },
  };
  return field;
}
