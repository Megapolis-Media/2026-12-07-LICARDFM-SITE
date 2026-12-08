const BANDS = [[45, 145], [145, 420], [420, 1200], [1200, 3500], [3500, 9000]];
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const approach = (value, target, dt, seconds) =>
  value + (target - value) * -Math.expm1(-dt / seconds);

export class MusicReactivity {
  constructor(sampleRate, fftSize) {
    const binWidth = sampleRate / fftSize;
    this.bins = BANDS.map(([low, high]) => [
      Math.ceil(low / binWidth),
      Math.min(fftSize / 2, Math.ceil(high / binWidth)),
    ]);
    this.levels = new Float32Array(this.bins.length);
    this.energy = new Float32Array(this.bins.length);
    this.average = new Float32Array(this.bins.length);
    this.reset();
  }

  reset() {
    this.levels.fill(0);
    this.energy.fill(0);
    this.average.fill(0);
    this.bass = 0;
    this.transientAverage = 0;
    this.hold = 0;
    this.pulse = 0;
    this.rms = 0;
    this.detectedBeats = 0;
    this.hasSignal = false;
  }

  update(spectrum, waveform, dt) {
    let squareSum = 0;
    if (waveform) {
      for (const sample of waveform) squareSum += sample * sample;
    }
    this.rms = waveform ? Math.sqrt(squareSum / waveform.length) : 0;
    const audible = spectrum && this.rms > 0.003;
    this.pulse *= Math.exp(-dt / 0.16);
    this.hold = Math.max(0, this.hold - dt);

    for (const [index, [first, end]] of this.bins.entries()) {
      let sum = 0;
      if (audible) {
        for (let bin = first; bin < end; bin++) sum += spectrum[bin];
      }
      const energy = sum / (255 * Math.max(1, end - first));
      this.energy[index] = energy;
      if (audible && !this.hasSignal) this.average[index] = energy;
      const accent = clamp((energy - this.average[index]) * 2.4);
      this.average[index] = approach(this.average[index], energy, dt, 0.9);
      const target = audible ? clamp(0.55 * energy + 0.65 * accent) : 0;
      this.levels[index] = approach(this.levels[index], target, dt, target > this.levels[index] ? 0.028 : 0.18);
    }

    // Follow the rising bass edge and require a gap between hits so a single kick triggers one accent.
    const bass = 0.78 * this.energy[0] + 0.22 * this.energy[1];
    if (audible && !this.hasSignal) this.bass = bass;
    const rise = Math.max(0, bass - this.bass);
    const threshold = Math.max(0.032, 2.6 * this.transientAverage + 0.015);
    if (audible && this.hold === 0 && bass > 0.12 && rise > threshold) {
      this.pulse = Math.max(this.pulse, clamp(0.55 + (rise - threshold) * 2.1));
      this.hold = 0.23;
      this.detectedBeats++;
    }
    this.bass = approach(this.bass, bass, dt, 0.095);
    this.transientAverage = approach(this.transientAverage, rise, dt, 0.7);
    this.hasSignal = Boolean(audible);
  }
}
