import { useEffect, useRef, useState } from "react";

let audio: AudioContext | undefined;

function unlock() {
  try {
    audio ??= new AudioContext();
    if (audio.state !== "running") void audio.resume().catch(() => {});
  } catch {
    // Keep the visual timer usable on devices without Web Audio.
  }
}

// Short attack and exponential decay keep the effects free of abrupt edges.
function strike(
  hz: number,
  level: number,
  duration: number,
  delay = 0,
  endHz = hz,
) {
  if (!audio) return;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  const start = audio.currentTime + delay;
  oscillator.frequency.setValueAtTime(hz, start);
  oscillator.frequency.exponentialRampToValueAtTime(
    endHz,
    start + duration * 0.6,
  );
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(
    level,
    start + Math.min(0.008, duration / 12),
  );
  gain.gain.exponentialRampToValueAtTime(0.00001, start + duration);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
  return () => oscillator.disconnect();
}

function pop() {
  strike(370, 0.095, 0.18, 0, 760);
}

function bell() {
  // Two gentle taps with a slightly detuned resonance and a glassy overtone.
  const voices = [0, 0.48].flatMap((delay) => [
    strike(660, 0.15, 1.95, delay),
    strike(663, 0.045, 1.6, delay),
    strike(1490, 0.036, 0.65, delay),
    strike(2620, 0.012, 0.21, delay),
  ]);
  return () => voices.forEach((stop) => stop?.());
}

function usePreference(key: string) {
  const [on, setOn] = useState(() => {
    try {
      return localStorage.getItem(key) !== "off";
    } catch {
      return true;
    }
  });
  function toggle() {
    setOn(!on);
    try {
      localStorage.setItem(key, on ? "off" : "on");
    } catch {
      /* Keep the in-memory preference. */
    }
  }
  return [on, toggle] as const;
}

export function useSounds(screen: string, seconds: number) {
  const [sound, toggleSound] = usePreference("eggys-sound");
  const [ticking, toggleTicking] = usePreference("eggys-ticking");
  const previous = useRef(seconds);

  useEffect(() => {
    if (
      sound &&
      ticking &&
      screen === "running" &&
      seconds < previous.current
    ) {
      strike(seconds % 2 ? 790 : 620, 0.034, 0.075, 0, 410);
    }
    previous.current = seconds;
  }, [screen, seconds, sound, ticking]);

  useEffect(() => {
    if (!sound || screen !== "ringing") return;
    let stop = bell();
    const interval = window.setInterval(() => {
      stop();
      stop = bell();
    }, 4000);
    return () => {
      clearInterval(interval);
      stop();
    };
  }, [screen, sound]);

  function feedback(event: React.MouseEvent) {
    const button = (event.target as Element).closest("button");
    if (!button) return;
    unlock();
    if (button.hasAttribute("data-mute") ? !sound : sound) pop();
  }
  return { sound, toggleSound, ticking, toggleTicking, feedback };
}
