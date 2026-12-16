"use client";

let context: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  context ??= new Ctor();
  return context;
}

function tone(
  frequency: number,
  duration: number,
  type: OscillatorType,
  gainValue: number,
  delay = 0,
): void {
  const ctx = getContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

export function playMove(): void {
  tone(520, 0.09, "sine", 0.05);
  tone(780, 0.07, "sine", 0.03, 0.02);
}

export function playInvalid(): void {
  tone(160, 0.16, "triangle", 0.05);
  tone(120, 0.2, "triangle", 0.04, 0.05);
}

export function playHint(): void {
  tone(660, 0.1, "sine", 0.04);
  tone(990, 0.12, "sine", 0.03, 0.06);
}

export function playWin(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((note, index) => tone(note, 0.22, "sine", 0.07, index * 0.09));
  tone(1318.5, 0.4, "sine", 0.04, 0.42);
}

export function playLose(): void {
  tone(392, 0.22, "sine", 0.05);
  tone(311, 0.28, "sine", 0.04, 0.16);
  tone(233, 0.4, "sine", 0.04, 0.34);
}

export function unlockAudio(): void {
  const ctx = getContext();
  if (ctx?.state === "suspended") void ctx.resume();
}
