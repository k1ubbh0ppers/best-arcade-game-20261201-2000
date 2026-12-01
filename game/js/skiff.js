// Starlight Skiff — the player's skiff: movement, banking, hitbox and drawing.
// The skiff is a slim twin-fin dart with a glowing cockpit and engine flame,
// drawn fresh from canvas paths every frame (no image assets).
export function createSkiff(playW, playH) {
  const skiff = {
    x: playW / 2,
    y: playH - 110,
    vx: 0,
    vy: 0,
    tilt: 0,
    invulnerable: 0,
    catchRadius: 34,
    hitRadius: 15,
    minY: playH * 0.45,
    maxY: playH - 56,

    reset(x, y) {
      this.x = x;
      this.y = y;
      this.vx = 0;
      this.vy = 0;
      this.tilt = 0;
      this.invulnerable = 0;
    },

    steer(dt, keys, mouse) {
      const accel = 2600;
      const maxSpeed = 520;
      let ax = 0;
      let ay = 0;
      if (keys.left) ax -= accel;
      if (keys.right) ax += accel;
      if (keys.up) ay -= accel;
      if (keys.down) ay += accel;
      this.vx += ax * dt;
      this.vy += ay * dt;
      if (mouse) {
        // Mouse steering: ease toward the pointer, keyboard still overrides.
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        if (Math.abs(dx) > 4) this.vx += Math.max(-accel, Math.min(accel, dx * 14)) * dt;
        if (Math.abs(dy) > 4) this.vy += Math.max(-accel, Math.min(accel, dy * 14)) * dt;
      }
      // Drag so the skiff stops dead when the player lets go.
      this.vx *= Math.pow(0.0001, dt);
      this.vy *= Math.pow(0.0001, dt);
      const speed = Math.hypot(this.vx, this.vy);
      if (speed > maxSpeed) {
        this.vx = (this.vx / speed) * maxSpeed;
        this.vy = (this.vy / speed) * maxSpeed;
      }
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.x = Math.max(30, Math.min(playW - 30, this.x));
      this.y = Math.max(this.minY, Math.min(this.maxY, this.y));
      this.tilt += (Math.max(-0.45, Math.min(0.45, this.vx / 1100)) - this.tilt) * Math.min(1, dt * 12);
      if (this.invulnerable > 0) this.invulnerable -= dt;
    },

    draw(ctx) {
      if (this.invulnerable > 0 && Math.floor(this.invulnerable * 12) % 2 === 0) return; // blink while shielded
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.tilt);
      // Engine flame, flickering with speed.
      const flame = 16 + Math.random() * 10 + Math.abs(this.vy) * 0.02;
      const glow = ctx.createLinearGradient(0, 14, 0, 14 + flame);
      glow.addColorStop(0, 'rgba(255, 214, 90, 0.95)');
      glow.addColorStop(0.5, 'rgba(255, 120, 40, 0.75)');
      glow.addColorStop(1, 'rgba(255, 60, 20, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.moveTo(-6, 14);
      ctx.lineTo(0, 14 + flame);
      ctx.lineTo(6, 14);
      ctx.closePath();
      ctx.fill();
      // Twin fins.
      ctx.fillStyle = '#ff5e7a';
      ctx.beginPath();
      ctx.moveTo(-4, 2);
      ctx.lineTo(-22, 16);
      ctx.lineTo(-14, 2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(4, 2);
      ctx.lineTo(22, 16);
      ctx.lineTo(14, 2);
      ctx.closePath();
      ctx.fill();
      // Hull: a slim dart, cyan rim, deep blue body.
      ctx.fillStyle = '#19d3ff';
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.lineTo(9, 4);
      ctx.lineTo(5, 14);
      ctx.lineTo(-5, 14);
      ctx.lineTo(-9, 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0b2a6b';
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(6, 4);
      ctx.lineTo(3, 11);
      ctx.lineTo(-3, 11);
      ctx.lineTo(-6, 4);
      ctx.closePath();
      ctx.fill();
      // Cockpit jewel.
      ctx.fillStyle = '#fff6c9';
      ctx.beginPath();
      ctx.ellipse(0, -8, 3.2, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
  };
  return skiff;
}
