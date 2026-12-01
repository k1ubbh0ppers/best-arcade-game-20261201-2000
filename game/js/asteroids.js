// Starlight Skiff — asteroids: the things you dodge. Each rock is a jagged
// polygon with its own spin, drift and tumble. A rock that screams past
// within a hair of the skiff without touching it counts as a near miss.
export function createRockField(playW, playH) {
  const field = {
    rocks: [],
    spawnTimer: 1.1,

    clear() {
      this.rocks.length = 0;
      this.spawnTimer = 1.1;
    },

    seedScene(count) {
      for (let i = 0; i < count; i++) {
        this.rocks.push(makeRock(60 + Math.random() * (playW - 120), 40 + Math.random() * (playH * 0.5)));
      }
    },

    step(dt, fallSpeed) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnTimer = 0.9 + Math.random() * 0.9;
        this.rocks.push(makeRock(50 + Math.random() * (playW - 100), -40, fallSpeed));
      }
      for (const r of this.rocks) {
        r.y += r.vy * dt;
        r.x += r.vx * dt;
        r.spin += r.spinSpeed * dt;
        if (r.x < 30 || r.x > playW - 30) r.vx *= -1;
      }
      this.rocks = this.rocks.filter((r) => r.y < playH + 60 && !r.spent);
    },

    hitsWithin(x, y, radius) {
      return this.rocks.filter((r) => {
        const dx = r.x - x;
        const dy = r.y - y;
        const reach = radius + r.radius * 0.82;
        return dx * dx + dy * dy < reach * reach;
      });
    },

    nearMisses(x, y) {
      const found = [];
      for (const r of this.rocks) {
        if (r.counted || r.spent) continue;
        const dx = r.x - x;
        const dy = r.y - y;
        const d = Math.hypot(dx, dy);
        const reach = 15 + r.radius * 0.82;
        // Counted once, the moment the rock has passed below the skiff.
        if (r.y > y + 30 && d < reach + 34) {
          r.counted = true;
          found.push(r);
        } else if (r.y > y + 90) {
          r.counted = true; // sailed past too far away to count
        }
      }
      return found;
    },

    remove(rock) {
      const i = this.rocks.indexOf(rock);
      if (i >= 0) this.rocks.splice(i, 1);
    },

    draw(ctx) {
      for (const r of this.rocks) {
        ctx.save();
        ctx.translate(r.x, r.y);
        ctx.rotate(r.spin);
        ctx.fillStyle = '#5a4a52';
        ctx.strokeStyle = '#ff6b5e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < r.points.length; i++) {
          const p = r.points[i];
          if (i === 0) ctx.moveTo(p[0], p[1]);
          else ctx.lineTo(p[0], p[1]);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Craters, so each rock reads as a lump, not a flat shape.
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        for (const c of r.craters) {
          ctx.beginPath();
          ctx.arc(c[0], c[1], c[2], 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    },
  };

  function makeRock(x, y, fallSpeed) {
    const radius = 18 + Math.random() * 22;
    const points = [];
    const n = 9;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = radius * (0.72 + Math.random() * 0.45);
      points.push([Math.cos(a) * rr, Math.sin(a) * rr]);
    }
    const craters = [];
    const nc = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < nc; i++) {
      craters.push([
        (Math.random() - 0.5) * radius,
        (Math.random() - 0.5) * radius,
        2.5 + Math.random() * 4,
      ]);
    }
    return {
      x,
      y,
      vx: (Math.random() - 0.5) * 46,
      vy: (fallSpeed ?? 170) * (0.6 + Math.random() * 0.5),
      spin: Math.random() * Math.PI * 2,
      spinSpeed: (Math.random() - 0.5) * 2.2,
      radius,
      points,
      craters,
      counted: false,
      spent: false,
    };
  }

  return field;
}
