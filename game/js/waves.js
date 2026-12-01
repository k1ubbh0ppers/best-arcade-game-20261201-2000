// Starlight Skiff — the wave director: raises the fall speed and the rock
// spawn pressure as the run goes on, and calls the next wave when the
// player has scooped enough shards or survived long enough.
export function createWaveDirector() {
  const director = {
    number: 1,
    fallSpeed: 150,
    nextWaveAt: 20,
    waveClock: 0,

    reset() {
      this.number = 1;
      this.fallSpeed = 150;
      this.nextWaveAt = 20;
      this.waveClock = 0;
    },

    direct(dt, shards, rocks) {
      this.waveClock += dt;
      // The rock field reads its own spawn timer, but the director tightens
      // it as waves climb by nudging the timer down each frame.
      const pressure = Math.min(0.55, (this.number - 1) * 0.09);
      if (rocks.spawnTimer > 0.55) rocks.spawnTimer -= pressure * dt;
    },

    checkWaveUp(collected, elapsed) {
      if (collected >= this.nextWaveAt || (this.waveClock >= 30 && this.number === 1)) {
        this.number += 1;
        this.fallSpeed = Math.min(150 + (this.number - 1) * 26, 380);
        this.nextWaveAt = collected + 18 + this.number * 2;
        this.waveClock = 0;
        return true;
      }
      return false;
    },
  };
  return director;
}
