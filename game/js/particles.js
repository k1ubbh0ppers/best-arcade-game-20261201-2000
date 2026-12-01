// Starlight Skiff — bursts and popups: sparkles when a shard is scooped,
// a debris explosion when the skiff is hit, and floating score text that
// rises and fades. Pure canvas, no assets.
export function createBurstLayer() {
  const layer = {
    bits: [],
    texts: [],

    clear() {
      this.bits.length = 0;
      this.texts.length = 0;
    },

    sparkle(x, y, color) {
      for (let i = 0; i < 12; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 60 + Math.random() * 160;
        this.bits.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 0.45 + Math.random() * 0.25,
          age: 0,
          size: 1.5 + Math.random() * 2.5,
          color,
        });
      }
    },

    explosion(x, y) {
      const colors = ['#ff5e7a', '#ffd75e', '#ffffff', '#ff9d5c'];
      for (let i = 0; i < 42; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 40 + Math.random() * 320;
        this.bits.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 0.6 + Math.random() * 0.6,
          age: 0,
          size: 2 + Math.random() * 3.5,
          color: colors[i % colors.length],
        });
      }
    },

    popup(x, y, text, color) {
      this.texts.push({ x, y, text, color, age: 0, life: 1.1 });
    },

    step(dt) {
      for (const b of this.bits) {
        b.age += dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vx *= Math.pow(0.02, dt);
        b.vy *= Math.pow(0.02, dt);
      }
      this.bits = this.bits.filter((b) => b.age < b.life);
      for (const t of this.texts) {
        t.age += dt;
        t.y -= 42 * dt;
      }
      this.texts = this.texts.filter((t) => t.age < t.life);
    },

    draw(ctx) {
      for (const b of this.bits) {
        ctx.globalAlpha = Math.max(0, 1 - b.age / b.life);
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const t of this.texts) {
        ctx.globalAlpha = Math.max(0, 1 - t.age / t.life);
        ctx.font = 'bold 18px "Segoe UI", Arial, sans-serif';
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, t.x, t.y);
      }
      ctx.globalAlpha = 1;
    },
  };
  return layer;
}
