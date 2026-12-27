import { useEffect, useState } from "react";

export const recipes = [
  ["normal", "Normal Boil", 8],
  ["hard", "Hard Boil", 12],
  ["soft", "Soft Boil", 6],
  ["poached", "Poached Egg", 4],
] as const;

type State =
  | { screen: "home" | "choose" | "ready" }
  | { screen: "running"; end: number }
  | { screen: "paused"; left: number };

const key = "eggys-v1";
function restore(): State {
  try {
    const s = JSON.parse(localStorage.getItem(key) || "null");
    if (s?.screen === "running" && Number.isFinite(s.end)) return s;
    if (s?.screen === "paused" && Number.isFinite(s.left) && s.left > 0)
      return s;
    if (s?.screen === "ready") return s;
  } catch {
    /* Storage may be disabled. */
  }
  return { screen: "home" };
}

let audio: AudioContext | undefined;
function unlock() {
  try {
    audio ??= new AudioContext();
    void audio.resume().catch(() => {});
  } catch {
    /* Visual alarm still works. */
  }
}

function ring() {
  if (audio?.state !== "running") return;
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  const t = audio.currentTime;
  tone.frequency.value = 880;
  volume.gain.value = 0;
  for (const offset of [0, 0.23, 0.46]) {
    volume.gain.setValueAtTime(0, t + offset);
    volume.gain.linearRampToValueAtTime(0.2, t + offset + 0.015);
    volume.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.2);
  }
  tone.connect(volume).connect(audio.destination);
  tone.start();
  tone.stop(t + 0.68);
  return () => tone.disconnect();
}

export function useTimer() {
  const [state, set] = useState<State>(restore);
  const [now, update] = useState(Date.now);
  const [sound, enable] = useState(true);
  const { screen } = state;
  const remaining =
    state.screen === "running"
      ? state.end - now
      : state.screen === "paused"
        ? state.left
        : 0;
  const seconds = Math.max(0, Math.ceil(remaining / 1000));
  const time =
    Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      /* In-memory only */
    }
    if (state.screen !== "running") return;
    function tick() {
      const current = Date.now();
      if (state.screen === "running" && current >= state.end)
        set({ screen: "ready" });
      else update(current);
    }
    tick();
    const interval = window.setInterval(tick, 200);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [state]);

  useEffect(() => {
    document.title =
      (screen === "ready" ? "Eggs ready!" : seconds ? time : "Egg Timer") +
      " · Eggys";
  }, [screen, time, seconds]);

  useEffect(() => {
    if (screen !== "ready" || !sound) return;
    let stop = ring();
    const interval = window.setInterval(() => {
      stop = ring();
    }, 2200);
    return () => {
      clearInterval(interval);
      stop?.();
    };
  }, [screen, sound]);

  function start(ms: number) {
    unlock();
    const current = Date.now();
    update(current);
    set({ screen: "running", end: current + ms });
  }

  function toggle() {
    if (state.screen === "paused") start(state.left);
    if (state.screen === "running") {
      const left = state.end - Date.now();
      set(left > 0 ? { screen: "paused", left } : { screen: "ready" });
    }
  }

  return {
    screen,
    time,
    sound,
    start,
    toggle,
    set,
    toggleSound() {
      unlock();
      enable(!sound);
    },
  };
}
